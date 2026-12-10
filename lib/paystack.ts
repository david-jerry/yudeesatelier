/**
 * Paystack client. Server-only: never import from a client component and never re-export
 * from a "use server" file (that would let browsers call Paystack with our secret key).
 */
import crypto from "crypto"
import { config } from "@/config"
import { CLogger } from "@/lib/logger"
import type { Kobo } from "@/lib/money"

if (typeof window !== "undefined") throw new Error("lib/paystack.ts is server-only")

const PAYSTACK_API = "https://api.paystack.co"

export type PaystackTransactionStatus = "success" | "failed" | "abandoned" | "ongoing" | "pending" | "reversed" | "queued" | "processing"

export type PaystackTransaction = {
    id: number
    status: PaystackTransactionStatus
    reference: string
    amount: Kobo
    currency: string
    paid_at: string | null
    gateway_response: string
    customer: { email: string }
    metadata: unknown
}

type PaystackEnvelope<T> = { status: boolean; message: string; data?: T }

export type PaystackResult<T> = { ok: true; data: T } | { ok: false; error: string; httpStatus?: number }

const paystackFetch = async <T>(path: string, init?: RequestInit): Promise<PaystackResult<T>> => {
    if (!config.PAYSTACK_SK) return { ok: false, error: "Payments are not configured" }
    try {
        const response = await fetch(`${PAYSTACK_API}${path}`, {
            ...init,
            headers: {
                Authorization: `Bearer ${config.PAYSTACK_SK}`,
                "Content-Type": "application/json",
                ...init?.headers,
            },
            cache: "no-store",
            signal: AbortSignal.timeout(15_000),
        })
        const body = (await response.json().catch(() => null)) as PaystackEnvelope<T> | null
        if (!response.ok || !body?.status || body.data === undefined) {
            return { ok: false, error: body?.message ?? `Paystack HTTP ${response.status}`, httpStatus: response.status }
        }
        return { ok: true, data: body.data }
    } catch (error) {
        CLogger.error("[paystack] request failed", { path, error })
        return { ok: false, error: "Could not reach the payment provider" }
    }
}

/** Start a transaction. `reference` must be ours and unique per order. */
export const initializeTransaction = (input: {
    email: string
    amount: Kobo
    reference: string
    callbackUrl: string
    metadata?: Record<string, string | number>
    currency?: "NGN"
}) =>
    paystackFetch<{ authorization_url: string; access_code: string; reference: string }>("/transaction/initialize", {
        method: "POST",
        body: JSON.stringify({
            email: input.email,
            amount: String(input.amount),
            reference: input.reference,
            currency: input.currency ?? "NGN",
            callback_url: input.callbackUrl,
            metadata: input.metadata ? JSON.stringify(input.metadata) : undefined,
        }),
    })

/** Look up a transaction's real state. Never trust a client-reported status. */
export const verifyTransaction = (reference: string) =>
    paystackFetch<PaystackTransaction>(`/transaction/verify/${encodeURIComponent(reference)}`, { method: "GET" })

/** Timing-safe check of the `x-paystack-signature` header (HMAC-SHA512 of the raw body). */
export const isValidWebhookSignature = (rawBody: string, signature: string | null): boolean => {
    if (!signature || !config.PAYSTACK_SK) return false
    const expected = crypto.createHmac("sha512", config.PAYSTACK_SK).update(rawBody).digest("hex")
    const a = Buffer.from(expected, "utf8")
    const b = Buffer.from(signature, "utf8")
    return a.length === b.length && crypto.timingSafeEqual(a, b)
}
