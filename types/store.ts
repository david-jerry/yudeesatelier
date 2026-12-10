/**
 * Storefront DTOs: the only shapes the storefront UI receives from the server.
 * All money is integer kobo (see lib/money.ts).
 */
import type { Kobo } from "@/lib/money"

export type SizeCode = "XS" | "S" | "M" | "L" | "XL" | "XXL" | "OS"

export type ProductImageDTO = { url: string; alt: string }

export type ProductCardDTO = {
	id: string
	slug: string
	name: string
	priceFrom: Kobo
	images: ProductImageDTO[] // first two used by the card (hover swap)
	tag: { slug: string; name: string } | null
	soldOut: boolean
	isNew: boolean
}

export type SizeVariantDTO = {
	id: string
	size: SizeCode
	price: Kobo // base price + variant extra
	measurements: { key: string; value: string; unit: "cm" | "in" }[]
}

export type ProductDetailDTO = ProductCardDTO & {
	description: string | null // sanitised HTML from the rich-text editor
	stock: number
	variants: SizeVariantDTO[]
}

export type ShopFacetsDTO = {
	tags: { slug: string; name: string; count: number }[]
	sizes: SizeCode[]
	priceMax: Kobo
}

export type ShopSort = "new" | "price-asc" | "price-desc"

export type CartLine = {
	productId: string
	variantId: string
	slug: string
	name: string
	size: SizeCode
	unitPrice: Kobo // display only: the server re-prices every line at checkout
	image: string | null
	quantity: number
}

export type OrderPaymentStatus = "paid" | "pending" | "failed"

export type CheckoutResultDTO = {
	orderId: string
	reference: string
	authorizationUrl: string
}

export type ConfirmResultDTO = {
	orderId: string
	status: OrderPaymentStatus
	total: Kobo
	email: string | null
	itemCount: number
}
