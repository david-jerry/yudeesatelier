import { toKobo, type Kobo } from "@/lib/money"

type EstimateInput = {
	quantity: string
	productSize: { extraAmount: string; product: { basePrice: string } }
}

/**
 * Estimated value of a bulk request, in integer kobo: (product base price + the size's
 * extra charge) × quantity. Quantity is a whole-number numeric column.
 */
export const estimateRequestTotal = ({ quantity, productSize }: EstimateInput): { unit: Kobo; total: Kobo; quantity: number } => {
	const units = Number.parseInt(quantity, 10)
	const count = Number.isSafeInteger(units) && units > 0 ? units : 0
	const unit = toKobo(productSize.product.basePrice) + toKobo(productSize.extraAmount)
	return { unit, total: unit * count, quantity: count }
}
