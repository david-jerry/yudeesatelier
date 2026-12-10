import { z } from "zod"

export const SIZE_CODES = ["XS", "S", "M", "L", "XL", "XXL", "OS"] as const

export const shopQuerySchema = z.object({
	cursor: z.string().max(200).optional(),
	limit: z.number().int().min(1).max(48).default(12),
	search: z.string().trim().max(80).optional(),
	tag: z.string().trim().max(80).optional(),
	size: z.enum(SIZE_CODES).optional(),
	minPrice: z.number().int().positive().optional(), // kobo
	maxPrice: z.number().int().positive().optional(), // kobo
	inStock: z.boolean().optional(),
	sort: z.enum(["new", "price-asc", "price-desc"]).default("new"),
})
export type ShopQuery = z.input<typeof shopQuerySchema>
