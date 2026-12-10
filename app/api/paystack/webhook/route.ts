import { NextResponse, type NextRequest } from "next/server"
import { CheckoutError, finalizePayment } from "@/db/services/checkout"
import { CLogger } from "@/lib/logger"
import { isValidWebhookSignature } from "@/lib/paystack"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type PaystackEvent = { event: string; data?: { reference?: string } }

/**
 * Paystack webhook. Signature-checked, then settled through the same idempotent
 * finalizePayment() the confirm page uses, which re-verifies with Paystack's API.
 */
export async function POST(request: NextRequest) {
    const rawBody = await request.text()
    if (!isValidWebhookSignature(rawBody, request.headers.get("x-paystack-signature"))) {
        return NextResponse.json({ ok: false }, { status: 401 })
    }

    let event: PaystackEvent
    try {
        event = JSON.parse(rawBody) as PaystackEvent
    } catch {
        return NextResponse.json({ ok: false }, { status: 400 })
    }

    const reference = event.data?.reference
    if (event.event !== "charge.success" || !reference) return NextResponse.json({ ok: true })

    try {
        await finalizePayment(reference)
        return NextResponse.json({ ok: true })
    } catch (error) {
        // Unknown references (not ours) and amount mismatches are final: don't make Paystack retry.
        if (error instanceof CheckoutError) {
            CLogger.warn("[paystack:webhook] not settled", { reference, code: error.code })
            return NextResponse.json({ ok: true })
        }
        CLogger.error("[paystack:webhook] transient failure; Paystack will retry", { reference, error })
        return NextResponse.json({ ok: false }, { status: 500 })
    }
}
