/**
 * Order + payment service. NOT a "use server" module: nothing here is callable from the
 * browser. Server actions (actions/checkout.ts), the Paystack webhook and the Inngest
 * cron call into it.
 *
 * Invariants
 * - Prices and totals are computed here from the database, in integer kobo.
 * - Stock is reserved when the order is created, inside the same transaction, with a
 *   guarded `stock >= n` update. It is released exactly once, by the same statement that
 *   moves the order out of `pending` (so a release can never run twice).
 * - An order becomes `paid` only after Paystack confirms the reference, amount and
 *   currency, via a guarded `WHERE status = 'pending'` update.
 */
import { createHash } from "crypto"
import { and, eq, inArray, lt, sql } from "drizzle-orm"
import { customAlphabet } from "nanoid"
import db from "@/db"
import { order, orderDelivery, orderItem } from "@/db/models/order"
import { productSizeVariant } from "@/db/models/product"
import { config } from "@/config"
import { inngest } from "@/inngest/client"
import { CLogger } from "@/lib/logger"
import { toKobo, toNairaString, type Kobo } from "@/lib/money"
import { initializeTransaction, verifyTransaction } from "@/lib/paystack"
import { cacheManager } from "@/lib/redis"
import type { CreateOrderInput } from "@/lib/validation/checkout"
import type { CheckoutResultDTO, ConfirmResultDTO, OrderPaymentStatus } from "@/types/store"

export const PENDING_ORDER_TTL_MINUTES = 30
const CHECKOUT_SESSION_TTL = 60 * 60 * 24 // seconds the Paystack link is remembered

/** Errors whose message is safe to show the shopper. */
export class CheckoutError extends Error {
    constructor(
        public readonly code:
            | "UNKNOWN_ITEM"
            | "OUT_OF_STOCK"
            | "IDEMPOTENCY_KEY_REUSED"
            | "CHECKOUT_EXPIRED"
            | "PAYMENT_INIT_FAILED"
            | "NOT_FOUND"
            | "PAYMENT_MISMATCH",
        message: string,
    ) {
        super(message)
        this.name = "CheckoutError"
    }
}

const newOrderId = (() => {
    const id = customAlphabet("23456789ABCDEFGHJKLMNPQRSTUVWXYZ", 10)
    return () => `ORD-${id()}`
})()

export const paymentReferenceFor = (orderId: string) => `YA-${orderId}`

const PAID_STATUSES = new Set(["paid", "processing", "shipped", "delivered"])

const toPaymentStatus = (status: string): OrderPaymentStatus =>
    PAID_STATUSES.has(status) ? "paid" : status === "pending" ? "pending" : "failed"

/** Stable fingerprint of what was ordered, so a reused idempotency key with a different bag is refused. */
const fingerprint = (input: CreateOrderInput): string =>
    createHash("sha256")
        .update(
            JSON.stringify({
                email: input.email.toLowerCase(),
                items: [...input.items].sort((a, b) => a.variantId.localeCompare(b.variantId)),
            }),
        )
        .digest("hex")

const isUniqueViolation = (error: unknown, constraint: string): boolean => {
    for (let e: unknown = error; e && typeof e === "object"; e = (e as { cause?: unknown }).cause) {
        const pg = e as { code?: string; constraint?: string }
        if (pg.code === "23505" && pg.constraint === constraint) return true
    }
    return false
}

type CheckoutSession = { fingerprint: string; authorizationUrl: string }
const sessionKey = (orderId: string) => `checkout:session:${orderId}`

// ────────────────────────────────────────────────────────────────────────────────
// Stock release (single statement: guarded status change + stock restore)
// ────────────────────────────────────────────────────────────────────────────────

/**
 * Move pending orders to `toStatus` and give their stock back, atomically. Orders that
 * are no longer pending are skipped, so calling this twice never restores stock twice.
 * Returns the order ids that were actually released.
 */
export async function releasePendingOrders(orderIds: string[], toStatus: "cancelled" | "failed"): Promise<string[]> {
    if (orderIds.length === 0) return []
    const result = await db.execute<{ order_id: string }>(sql`
        WITH released AS (
            UPDATE "order" SET status = ${toStatus}, updated_at = now()
            WHERE order_id IN (${sql.join(orderIds.map((id) => sql`${id}`), sql`, `)})
              AND status = 'pending'
            RETURNING order_id
        ),
        qty AS (
            SELECT oi.product_id, sum(oi.quantity)::int AS q
            FROM order_item oi JOIN released r ON r.order_id = oi.order_id
            GROUP BY oi.product_id
        ),
        restored AS (
            -- Data-modifying CTEs always run to completion, referenced or not.
            UPDATE product p SET stock = p.stock + qty.q, updated_at = now()
            FROM qty WHERE p.id = qty.product_id
            RETURNING p.id
        )
        SELECT order_id FROM released
    `)
    return result.rows.map((r) => r.order_id)
}

// ────────────────────────────────────────────────────────────────────────────────
// Create order
// ────────────────────────────────────────────────────────────────────────────────

export async function createOrderForCheckout(
    input: CreateOrderInput,
    userId: string | null,
): Promise<CheckoutResultDTO> {
    const print = fingerprint(input)

    // Serialise everything for this key; the unique index on idempotency_key is the backstop.
    return cacheManager.withLock(
        `checkout:${input.idempotencyKey}`,
        async () => {
            const existing = await db.query.order.findFirst({
                where: eq(order.idempotencyKey, input.idempotencyKey),
                columns: { orderId: true, status: true, paymentReference: true },
            })
            if (existing) return resumeExistingCheckout(existing, print)

            let created: CreatedOrder
            try {
                created = await insertOrderWithStock(input, userId)
            } catch (error) {
                // Backstop if the lock ever lapsed: the unique key means someone else won.
                if (!isUniqueViolation(error, "order_idempotency_key_unique")) throw error
                const winner = await db.query.order.findFirst({
                    where: eq(order.idempotencyKey, input.idempotencyKey),
                    columns: { orderId: true, status: true, paymentReference: true },
                })
                if (!winner) throw error
                return resumeExistingCheckout(winner, print)
            }
            return startPayment(created, input.email, print)
        },
        30_000,
        60,
    )
}

async function resumeExistingCheckout(
    existing: { orderId: string; status: string; paymentReference: string | null },
    print: string,
): Promise<CheckoutResultDTO> {
    const session = await cacheManager.get<CheckoutSession>(sessionKey(existing.orderId))
    if (session && session.fingerprint !== print) {
        throw new CheckoutError("IDEMPOTENCY_KEY_REUSED", "This checkout was already started with a different bag. Please refresh and try again.")
    }
    if (existing.status !== "pending" || !session || !existing.paymentReference) {
        throw new CheckoutError("CHECKOUT_EXPIRED", "This checkout has ended. Please review your bag and try again.")
    }
    return { orderId: existing.orderId, reference: existing.paymentReference, authorizationUrl: session.authorizationUrl }
}

type CreatedOrder = { orderId: string; reference: string; total: Kobo }

async function insertOrderWithStock(input: CreateOrderInput, userId: string | null): Promise<CreatedOrder> {
    const variantIds = [...new Set(input.items.map((i) => i.variantId))]

    // One query: variants with their product's price and stock.
    const variants = await db.query.productSizeVariant.findMany({
        where: inArray(productSizeVariant.id, variantIds),
        columns: { id: true, size: true, extraAmount: true, productId: true },
        with: { product: { columns: { id: true, name: true, basePrice: true, stock: true } } },
    })
    const byId = new Map(variants.map((v) => [v.id, v]))

    const lines = input.items.map((item) => {
        const variant = byId.get(item.variantId)
        if (!variant) throw new CheckoutError("UNKNOWN_ITEM", "An item in your bag is no longer available. Please remove it and try again.")
        const unitPrice = toKobo(variant.product.basePrice) + toKobo(variant.extraAmount)
        return { ...item, productId: variant.productId, productName: variant.product.name, unitPrice }
    })

    // Aggregate per product: sizes of the same product share one stock count.
    const perProduct = new Map<string, { quantity: number; name: string; stock: number }>()
    for (const line of lines) {
        const current = perProduct.get(line.productId)
        const stock = byId.get(line.variantId)!.product.stock
        perProduct.set(line.productId, { quantity: (current?.quantity ?? 0) + line.quantity, name: line.productName, stock })
    }
    for (const p of perProduct.values()) {
        if (p.stock < p.quantity) {
            throw new CheckoutError("OUT_OF_STOCK", p.stock <= 0 ? `${p.name} has sold out.` : `Only ${p.stock} of ${p.name} left.`)
        }
    }

    const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0)
    const orderId = newOrderId()
    const reference = paymentReferenceFor(orderId)

    await db.transaction(async (tx) => {
        // Reserve stock for every product in one guarded statement.
        const wanted = [...perProduct.entries()]
        const reserved = await tx.execute<{ id: string }>(sql`
            UPDATE product AS p SET stock = p.stock - v.qty, updated_at = now()
            FROM (VALUES ${sql.join(wanted.map(([id, p]) => sql`(${id}, ${p.quantity}::int)`), sql`, `)}) AS v(id, qty)
            WHERE p.id = v.id AND p.stock >= v.qty
            RETURNING p.id
        `)
        if (reserved.rows.length !== wanted.length) {
            const ok = new Set(reserved.rows.map((r) => r.id))
            const short = wanted.find(([id]) => !ok.has(id))
            throw new CheckoutError("OUT_OF_STOCK", `${short?.[1].name ?? "An item"} just sold out.`)
        }

        await tx.insert(order).values({
            orderId,
            idempotencyKey: input.idempotencyKey,
            userId,
            email: input.email.toLowerCase(),
            guestEmail: userId ? null : input.email.toLowerCase(),
            phone: input.shipping.phone,
            currency: "NGN",
            subtotal: toNairaString(subtotal),
            totalAmount: toNairaString(subtotal),
            status: "pending",
            paymentReference: reference,
            isPaid: false,
        })
        await tx.insert(orderItem).values(
            lines.map((l) => ({
                orderId,
                productId: l.productId,
                sizeVariantId: l.variantId,
                quantity: l.quantity,
                priceAtPurchase: toNairaString(l.unitPrice),
            })),
        )
        await tx.insert(orderDelivery).values({
            orderId,
            status: "pending",
            shippingAddress: `${input.shipping.fullName}, ${input.shipping.address}`,
            shippingCity: input.shipping.city,
            shippingState: input.shipping.state,
            shippingPostalCode: input.shipping.postalCode || null,
            shippingCountry: input.shipping.country,
        })
    })

    return { orderId, reference, total: subtotal }
}

async function startPayment(created: CreatedOrder, email: string, print: string): Promise<CheckoutResultDTO> {
    const init = await initializeTransaction({
        email,
        amount: created.total,
        reference: created.reference,
        callbackUrl: `${config.DOMAIN}/checkout/confirm`,
        metadata: { orderId: created.orderId },
    })

    if (!init.ok) {
        await releasePendingOrders([created.orderId], "cancelled")
        CLogger.error("[checkout] Paystack init failed; order cancelled and stock released", {
            orderId: created.orderId,
            error: init.error,
        })
        throw new CheckoutError("PAYMENT_INIT_FAILED", "We couldn't start the payment. Nothing was charged; please try again.")
    }

    await cacheManager.set<CheckoutSession>(
        sessionKey(created.orderId),
        { fingerprint: print, authorizationUrl: init.data.authorization_url },
        CHECKOUT_SESSION_TTL,
    )
    await invalidateOrderCaches()
    return { orderId: created.orderId, reference: created.reference, authorizationUrl: init.data.authorization_url }
}

// ────────────────────────────────────────────────────────────────────────────────
// Confirm payment (confirm page, webhook, cron all land here)
// ────────────────────────────────────────────────────────────────────────────────

const maskEmail = (email: string | null): string | null => {
    if (!email) return null
    const [name, domain] = email.split("@")
    if (!domain) return null
    return `${name.slice(0, 1)}${"•".repeat(Math.max(1, Math.min(name.length - 1, 6)))}@${domain}`
}

async function loadOrderByReference(reference: string) {
    return db.query.order.findFirst({
        where: eq(order.paymentReference, reference),
        columns: { orderId: true, status: true, totalAmount: true, currency: true, email: true, userId: true },
        with: { items: { columns: { quantity: true } } },
    })
}

type LoadedOrder = NonNullable<Awaited<ReturnType<typeof loadOrderByReference>>>

const toConfirmDTO = (o: LoadedOrder, status = o.status): ConfirmResultDTO => ({
    orderId: o.orderId,
    status: toPaymentStatus(status),
    total: toKobo(o.totalAmount),
    email: maskEmail(o.email),
    itemCount: o.items.reduce((n, i) => n + i.quantity, 0),
})

/**
 * Verify `reference` with Paystack and settle the order. Safe to call any number of
 * times, concurrently, from any entry point.
 */
export async function finalizePayment(reference: string): Promise<ConfirmResultDTO> {
    return cacheManager.withLock(
        `payment:${reference}`,
        async () => {
            const current = await loadOrderByReference(reference)
            if (!current) throw new CheckoutError("NOT_FOUND", "We couldn't find that order.")
            if (PAID_STATUSES.has(current.status)) return toConfirmDTO(current)

            const verified = await verifyTransaction(reference)
            if (!verified.ok) {
                // Unknown to Paystack yet (or Paystack is down): leave the order as it is.
                CLogger.warn("[checkout] verify failed", { reference, error: verified.error })
                return toConfirmDTO(current)
            }
            const tx = verified.data

            if (tx.status === "success") {
                const expected = toKobo(current.totalAmount)
                if (tx.amount !== expected || tx.currency !== current.currency || tx.reference !== reference) {
                    CLogger.error("[checkout] PAYMENT MISMATCH — order left pending for review", {
                        reference,
                        expected,
                        paid: tx.amount,
                        currency: tx.currency,
                    })
                    throw new CheckoutError("PAYMENT_MISMATCH", "Your payment needs a quick manual check. We'll email you shortly.")
                }
                const becamePaid = await markPaid(current, tx.paid_at ? new Date(tx.paid_at) : new Date())
                await invalidateOrderCaches(current.userId)
                if (becamePaid) await announcePaid(current.orderId)
                const settled = await loadOrderByReference(reference)
                return toConfirmDTO(settled ?? current)
            }

            if (tx.status === "failed" || tx.status === "reversed") {
                await releasePendingOrders([current.orderId], "failed")
                await invalidateOrderCaches(current.userId)
                return toConfirmDTO(current, "failed")
            }

            // abandoned / ongoing / pending: the shopper may still pay on the same link.
            return toConfirmDTO(current)
        },
        30_000,
        60,
    )
}

/**
 * Queue the receipt and the studio alert. The event id makes Inngest drop a repeat, and a
 * failure here never undoes the payment: it is logged (and alerted) for a manual resend.
 */
async function announcePaid(orderId: string) {
    try {
        await inngest.send({ id: `order-paid-${orderId}`, name: "order/paid", data: { orderId } })
    } catch (error) {
        CLogger.error("[checkout] paid, but the order emails could not be queued", { orderId, error })
    }
}

/** Returns true only for the call that moved the order to paid. */
async function markPaid(current: LoadedOrder, paidAt: Date): Promise<boolean> {
    if (current.status === "pending") {
        const updated = await db
            .update(order)
            .set({ status: "paid", isPaid: true, paidAt, updatedAt: new Date() })
            .where(and(eq(order.orderId, current.orderId), eq(order.status, "pending")))
            .returning({ orderId: order.orderId })
        if (updated.length > 0) return true
    }

    // Paid after we had already released the reservation (expired / failed). Take the
    // stock again if we still can; either way the shopper's money is recorded.
    return db.transaction(async (tx) => {
        const revived = await tx
            .update(order)
            .set({ status: "paid", isPaid: true, paidAt, updatedAt: new Date() })
            .where(and(eq(order.orderId, current.orderId), inArray(order.status, ["cancelled", "failed"])))
            .returning({ orderId: order.orderId })
        if (revived.length === 0) return false
        const retaken = await tx.execute<{ id: string }>(sql`
            WITH qty AS (
                SELECT product_id, sum(quantity)::int AS q FROM order_item
                WHERE order_id = ${current.orderId} GROUP BY product_id
            )
            UPDATE product p SET stock = greatest(p.stock - qty.q, 0), updated_at = now()
            FROM qty WHERE p.id = qty.product_id
            RETURNING p.id
        `)
        CLogger.warn("[checkout] Late payment on a released order — check stock by hand", {
            orderId: current.orderId,
            products: retaken.rows.length,
        })
        return true
    })
}

// ────────────────────────────────────────────────────────────────────────────────
// Expiry (Inngest cron)
// ────────────────────────────────────────────────────────────────────────────────

/**
 * Release stock held by unpaid orders older than PENDING_ORDER_TTL_MINUTES. Each order is
 * checked with Paystack first so a payment whose webhook was missed is still honoured.
 */
export async function releaseExpiredOrders(batchSize = 50): Promise<{ released: number; settled: number }> {
    const cutoff = new Date(Date.now() - PENDING_ORDER_TTL_MINUTES * 60_000)
    const stale = await db
        .select({ orderId: order.orderId, reference: order.paymentReference })
        .from(order)
        .where(and(eq(order.status, "pending"), lt(order.createdAt, cutoff)))
        .limit(batchSize)

    const toRelease: string[] = []
    let settled = 0
    for (const o of stale) {
        if (!o.reference) {
            toRelease.push(o.orderId)
            continue
        }
        try {
            const result = await finalizePayment(o.reference)
            if (result.status === "paid") settled++
            else if (result.status === "pending") toRelease.push(o.orderId)
        } catch (error) {
            CLogger.error("[checkout] expiry check failed; leaving order", { orderId: o.orderId, error })
        }
    }
    const released = await releasePendingOrders(toRelease, "cancelled")
    if (released.length > 0 || settled > 0) await invalidateOrderCaches()
    return { released: released.length, settled }
}

// ────────────────────────────────────────────────────────────────────────────────

export async function invalidateOrderCaches(userId?: string | null) {
    await Promise.all([
        cacheManager.invalidateByTag("orders_list"),
        cacheManager.invalidateByTag("orders"),
        cacheManager.invalidateByTag("admin_dashboard"),
        cacheManager.invalidateByTag("products_list"),
        cacheManager.invalidateByTag("storefront"),
        userId ? cacheManager.invalidateByTag(`user_orders:${userId}`) : Promise.resolve(),
    ])
}

/** Convenience for callers that only need the stored state (no Paystack call). */
export async function getOrderPaymentState(reference: string): Promise<ConfirmResultDTO | null> {
    const o = await loadOrderByReference(reference)
    return o ? toConfirmDTO(o) : null
}

export { toPaymentStatus }
