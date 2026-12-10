"use server"

import { z } from "zod"
import { CheckoutError, createOrderForCheckout, finalizePayment } from "@/db/services/checkout"
import { getSession, toErrorResponse } from "@/lib/session"
import { confirmPaymentSchema, createOrderSchema, type CreateOrderInput } from "@/lib/validation/checkout"
import type { APIResponse } from "@/types/api"
import type { CheckoutResultDTO, ConfirmResultDTO } from "@/types/store"

const fail = <T>(message: string, error_code: string): APIResponse<T> => ({
    success: false,
    message,
    error_code,
    timestamp: new Date(),
})

const fromError = <T>(error: unknown, fallback: string): APIResponse<T> => {
    if (error instanceof CheckoutError) return fail(error.message, error.code)
    if (error instanceof z.ZodError) return fail(error.issues[0]?.message ?? "Please check your details", "VALIDATION_ERROR")
    return toErrorResponse<T>(error, { message: fallback, code: "CHECKOUT_ERROR" })
}

/**
 * Create an order from the bag and start a Paystack payment.
 * Idempotent on `input.idempotencyKey`: repeats return the same order and payment link.
 * Prices and stock come from the database; the client only sends variant ids + quantities.
 */
export async function createOrder(input: CreateOrderInput): Promise<APIResponse<CheckoutResultDTO>> {
    try {
        const parsed = createOrderSchema.parse(input)
        const session = await getSession()
        if (session?.user.isBanned) return fail("This account is suspended", "BANNED")

        const data = await createOrderForCheckout(parsed, session?.user.id ?? null)
        return { success: true, message: "Order created", data, timestamp: new Date() }
    } catch (error) {
        return fromError(error, "We couldn't place your order. Nothing was charged; please try again.")
    }
}

/**
 * Confirm a payment by its Paystack reference. The server verifies with Paystack; the
 * browser's word is never taken. Safe to call repeatedly (page refreshes, retries).
 */
export async function confirmPayment(input: { reference: string }): Promise<APIResponse<ConfirmResultDTO>> {
    try {
        const { reference } = confirmPaymentSchema.parse(input)
        const data = await finalizePayment(reference)
        return { success: true, message: `Payment ${data.status}`, data, timestamp: new Date() }
    } catch (error) {
        return fromError(error, "We couldn't confirm your payment yet. Please refresh in a moment.")
    }
}
