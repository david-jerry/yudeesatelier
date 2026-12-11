import { eq } from "drizzle-orm"
import db from "@/db"
import { order } from "@/db/models/order"
import { config } from "@/config"
import { toKobo } from "@/lib/money"
import type { OrderEmailData } from "@/components/emails/OrderSummary"

export type OrderEmailContext = {
	data: OrderEmailData
	/** Where the receipt goes (signed-in or guest). */
	email: string | null
	signedIn: boolean
	status: string
	/** Customer link: their order page when signed in, the shop for guests. */
	customerHref: string
	/** Staff link to the order in the back office. */
	dashboardHref: string
}

/** Everything an order email needs, in one query (items, product names, sizes, delivery). */
export async function loadOrderEmailContext(orderId: string): Promise<OrderEmailContext | null> {
	const row = await db.query.order.findFirst({
		where: eq(order.orderId, orderId),
		columns: { orderId: true, email: true, phone: true, userId: true, totalAmount: true, status: true },
		with: {
			user: { columns: { name: true } },
			delivery: { columns: { shippingAddress: true, shippingCity: true, shippingState: true, shippingCountry: true } },
			items: {
				columns: { quantity: true, priceAtPurchase: true },
				with: {
					product: { columns: { name: true } },
					sizeVariant: { columns: { size: true } },
				},
			},
		},
	})
	if (!row) return null

	const delivery = row.delivery
	const address = delivery
		? [delivery.shippingAddress, delivery.shippingCity, delivery.shippingState, delivery.shippingCountry].filter(Boolean).join(", ")
		: null
	const orderHref = `${config.DOMAIN}/dashboard/history/${row.orderId}`

	return {
		data: {
			orderId: row.orderId,
			customerName: row.user?.name ?? null,
			lines: row.items.map((item) => ({
				name: item.product?.name ?? "Item",
				size: item.sizeVariant?.size ?? null,
				quantity: item.quantity,
				lineTotal: toKobo(item.priceAtPurchase) * item.quantity,
			})),
			total: toKobo(row.totalAmount),
			address,
			phone: row.phone,
		},
		email: row.email,
		signedIn: Boolean(row.userId),
		status: row.status,
		customerHref: row.userId ? orderHref : `${config.DOMAIN}/shop`,
		dashboardHref: orderHref,
	}
}
