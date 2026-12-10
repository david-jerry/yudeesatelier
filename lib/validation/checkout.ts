import { z } from "zod"

export const MAX_LINE_QUANTITY = 10

export const shippingSchema = z.object({
	fullName: z.string().trim().min(2, "Enter your full name").max(120),
	phone: z.string().trim().min(7, "Enter a phone number we can reach you on").max(20),
	address: z.string().trim().min(5, "Enter your street address").max(240),
	city: z.string().trim().min(2, "Enter your city").max(80),
	state: z.string().trim().min(2, "Enter your state").max(80),
	postalCode: z.string().trim().max(12).optional().or(z.literal("")),
	country: z.string().trim().min(2).max(56),
})

/** What the checkout form collects. */
export const checkoutFormSchema = z.object({
	email: z.email("Enter a valid email for your receipt"),
	shipping: shippingSchema,
})
export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>

/** What the createOrder action accepts: the form plus the bag and an idempotency key. */
export const createOrderSchema = checkoutFormSchema.extend({
	idempotencyKey: z.uuid(),
	items: z
		.array(
			z.object({
				variantId: z.string().min(1),
				quantity: z.number().int().min(1).max(MAX_LINE_QUANTITY),
			}),
		)
		.min(1, "Your bag is empty")
		.max(50),
})
export type CreateOrderInput = z.infer<typeof createOrderSchema>

export const confirmPaymentSchema = z.object({
	reference: z.string().trim().min(6).max(100),
})
