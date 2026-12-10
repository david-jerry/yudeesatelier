import type { OrderDetail } from "@/db/models/order"
import { formatNaira, toKobo } from "@/lib/money"
import { SectionHeading } from "@/components/dashboard/SectionHeading"

const naira = (value: string) => formatNaira(toKobo(value))

/** Delivery address, order lines and total for one order. */
export function OrderDetailsView({ order }: { order: OrderDetail }) {
	return (
		<div className="space-y-10">
			<section className="space-y-4">
				<SectionHeading title="Delivery" />
				<div className="space-y-1.5">
					<p className="font-heading text-[15px] font-medium">{order.user?.name || "Customer"}</p>
					<p className="text-sm leading-relaxed text-muted-foreground">
						{order.delivery?.shippingAddress}, <br />
						{order.delivery?.shippingCity}, {order.delivery?.shippingState}{" "}
						{order.delivery?.shippingPostalCode}
					</p>
					<p className="label pt-1">Phone {order.phone}</p>
				</div>
			</section>

			<section className="space-y-4">
				<SectionHeading title="Items" />
				<table className="w-full border-collapse text-left">
					<thead>
						<tr className="border-b border-border">
							<th className="label py-3 font-normal">Item</th>
							<th className="label py-3 text-center font-normal">Qty</th>
							<th className="label py-3 text-right font-normal">Price</th>
						</tr>
					</thead>
					<tbody>
						{order.items.map((item, i) => (
							<tr key={`${item.sizeVariantId}-${i}`} className="border-b border-border">
								<td className="max-w-0 truncate py-3 pr-4">
									<span className="font-heading text-[14px]">{item.product?.name ?? item.productId}</span>
									{item.sizeVariant && (
										<span className="ml-2 font-mono text-[12px] text-muted-foreground">({item.sizeVariant.size})</span>
									)}
								</td>
								<td className="py-3 text-center font-mono text-[12px] tabular-nums">{item.quantity}</td>
								<td className="py-3 text-right font-mono text-[12px] tabular-nums">
									{naira(item.priceAtPurchase)}
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</section>

			<section className="flex items-end justify-between border-t border-foreground pt-4">
				<p className="label">Total (NGN)</p>
				<p className="display text-5xl tabular-nums">{naira(order.totalAmount)}</p>
			</section>
		</div>
	)
}
