"use server"

import { and, desc, eq, ilike, inArray, lt, ne, or } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import db from "@/db"
import { order, type FullOrder, type OrderDetail } from "@/db/models/order"
import { user } from "@/db/models/user"
import { invalidateOrderCaches, releasePendingOrders } from "@/db/services/checkout"
import { cacheManager } from "@/lib/redis"
import { inngest } from "@/inngest/client"
import { CLogger } from "@/lib/logger"
import { requireStaff, requireUser, toErrorResponse } from "@/lib/session"
import { orderNumberSchema } from "@/lib/validation/dashboard"
import type { APIResponse, PaginatedAPIResponse } from "@/types/api"

const listSchema = z.object({
    limit: z.number().int().min(1).max(50).default(10),
    cursor: z.iso.datetime().optional(),
    search: z.string().trim().max(80).optional(),
    status: z.string().trim().max(20).optional(),
})

const ORDER_RELATIONS = {
    user: true,
    items: true,
    delivery: true,
} as const

/** The list relations plus each line's product name and size, in the same query. */
const ORDER_DETAIL_RELATIONS = {
    ...ORDER_RELATIONS,
    items: {
        with: {
            product: { columns: { name: true, slug: true } },
            sizeVariant: { columns: { size: true } },
        },
    },
} as const

const paginate = (rows: FullOrder[], limit: number, cursor?: string) => {
    const hasMore = rows.length > limit
    const records = hasMore ? rows.slice(0, limit) : rows
    const last = records[records.length - 1]
    return {
        records,
        pagination: {
            nextCursor: hasMore && last ? new Date(last.createdAt).toISOString() : undefined,
            prevCursor: cursor,
            hasMore,
        },
    }
}

/** Staff: every order, newest first, with search and status filter. */
export async function getOrders(params: z.input<typeof listSchema>): Promise<PaginatedAPIResponse<FullOrder>> {
    try {
        await requireStaff()
        const { limit, cursor, search, status } = listSchema.parse(params)
        const term = search?.toLowerCase() ?? ""
        const cacheKey = `admin:orders:status:${status || "all"}:c:${cursor || "head"}:l:${limit}:q:${term || "none"}`

        const data = await cacheManager.wrap(
            cacheKey,
            async () => {
                const filters = []
                if (cursor) filters.push(lt(order.createdAt, new Date(cursor)))
                if (status && status !== "all") filters.push(eq(order.status, status))
                if (term) {
                    // Match users by name/email with a subquery rather than a join per row.
                    const userMatch = db
                        .select({ id: user.id })
                        .from(user)
                        .where(or(ilike(user.name, `%${term}%`), ilike(user.email, `%${term}%`)))
                    filters.push(
                        or(
                            ilike(order.orderId, `%${term}%`),
                            ilike(order.email, `%${term}%`),
                            ilike(order.guestEmail, `%${term}%`),
                            inArray(order.userId, userMatch),
                        ),
                    )
                }
                const rows = (await db.query.order.findMany({
                    where: filters.length > 0 ? and(...filters) : undefined,
                    with: ORDER_RELATIONS,
                    orderBy: [desc(order.createdAt)],
                    limit: limit + 1,
                })) as FullOrder[]
                return paginate(rows, limit, cursor)
            },
            term ? 300 : 1800,
            ["orders_list", "admin_orders", "orders"],
        )
        return { success: true, message: "Orders fetched", data, timestamp: new Date() }
    } catch (error) {
        return toErrorResponse(error, { message: "Couldn't load orders", code: "FETCH_ERROR" })
    }
}

/** Tell the customer about shipped / delivered. Never fails the status change itself. */
async function announceStatus(orderId: string, status: string) {
    try {
        await inngest.send({ id: `order-status-${orderId}-${status}`, name: "order/status-changed", data: { orderId, status } })
    } catch (error) {
        CLogger.error("[orders] status saved, but the customer email could not be queued", { orderId, status, error })
    }
}

/** Fulfilment states staff can move a paid order between. */
const FULFILMENT = ["processing", "shipped", "delivered"] as const
const statusUpdateSchema = z.object({
    orderId: z.string().min(1).max(40),
    status: z.enum([...FULFILMENT, "cancelled"]),
})

/**
 * Staff: change an order's status. Guarded so it can't race payment settlement:
 * - unpaid (`pending`) orders can only be cancelled, which releases their stock once;
 * - paid orders move between processing / shipped / delivered.
 */
export async function updateOrderStatus(orderId: string, status: string): Promise<APIResponse<{ orderId: string }>> {
    try {
        await requireStaff()
        const input = statusUpdateSchema.parse({ orderId, status })

        let changed = false
        if (input.status === "cancelled") {
            changed = (await releasePendingOrders([input.orderId], "cancelled")).length > 0
            if (!changed) {
                return { success: false, message: "Only unpaid orders can be cancelled here. Refund paid orders in Paystack first.", error_code: "INVALID_TRANSITION", timestamp: new Date() }
            }
        } else {
            const updated = await db
                .update(order)
                .set({ status: input.status, updatedAt: new Date() })
                // Same-status clicks change nothing, so they never send a second email.
                .where(and(eq(order.orderId, input.orderId), eq(order.isPaid, true), ne(order.status, input.status)))
                .returning({ userId: order.userId })
            changed = updated.length > 0
            if (!changed) {
                return { success: false, message: "That order isn't paid yet or is already marked " + input.status + ".", error_code: "INVALID_TRANSITION", timestamp: new Date() }
            }
            await invalidateOrderCaches(updated[0].userId)
            await announceStatus(input.orderId, input.status)
        }

        if (input.status === "cancelled") await invalidateOrderCaches()
        revalidatePath("/dashboard/history")
        return { success: true, message: `Order marked ${input.status}`, data: { orderId: input.orderId }, timestamp: new Date() }
    } catch (error) {
        return toErrorResponse(error, { message: "Couldn't update the order", code: "UPDATE_ERROR" })
    }
}

/** The signed-in shopper's own orders. */
export async function getUserOrders(params: { limit?: number; cursor?: string }): Promise<PaginatedAPIResponse<FullOrder>> {
    try {
        const me = await requireUser()
        const { limit, cursor } = listSchema.pick({ limit: true, cursor: true }).parse(params)
        const cacheKey = `user_orders:${me.id}:c:${cursor || "head"}:l:${limit}`

        const data = await cacheManager.wrap(
            cacheKey,
            async () => {
                const filters = [eq(order.userId, me.id)]
                if (cursor) filters.push(lt(order.createdAt, new Date(cursor)))
                const rows = (await db.query.order.findMany({
                    where: and(...filters),
                    with: ORDER_RELATIONS,
                    orderBy: [desc(order.createdAt)],
                    limit: limit + 1,
                })) as FullOrder[]
                return paginate(rows, limit, cursor)
            },
            1800,
            [`user_orders:${me.id}`, "orders"],
        )
        return { success: true, message: "Orders retrieved", data, timestamp: new Date() }
    } catch (error) {
        return toErrorResponse(error, { message: "Couldn't load your orders", code: "FETCH_ERROR" })
    }
}

/**
 * One order with its delivery, customer and lines. Shoppers may read only their own
 * orders; staff may read any. Someone else's order reads as "not found".
 */
export async function getOrder(orderId: string): Promise<APIResponse<OrderDetail>> {
    try {
        const me = await requireUser()
        const id = orderNumberSchema.parse(orderId)
        const isStaff = Boolean(me.isAdmin || me.isStaff)
        const row = (await db.query.order.findFirst({
            where: isStaff ? eq(order.orderId, id) : and(eq(order.orderId, id), eq(order.userId, me.id)),
            with: ORDER_DETAIL_RELATIONS,
        })) as OrderDetail | undefined
        if (!row) return { success: false, message: "That order doesn't exist", error_code: "NOT_FOUND", timestamp: new Date() }
        return { success: true, message: "Order loaded", data: row, timestamp: new Date() }
    } catch (error) {
        return toErrorResponse(error, { message: "Couldn't load the order", code: "FETCH_ERROR" })
    }
}
