import Link from "next/link"
import { format } from "date-fns"
import type { Order, OrderItem } from "@/db/models/order"
import { SectionHeading } from "@/components/dashboard/SectionHeading"
import { StatusBadge } from "@/components/dashboard/StatusBadge"
import { formatNaira, toKobo } from "@/lib/money"

type RecentOrdersProps = { orders: (Order & { items: OrderItem[] })[] }

const viewAll = (
	<Link
		href="/dashboard/history"
		className="font-mono text-[11px] uppercase tracking-[0.08em] underline-offset-4 hover:text-primary hover:underline"
	>
		All orders
	</Link>
)

/** The last few orders as a hairline table. */
export const RecentOrders = ({ orders }: RecentOrdersProps) => (
	<section className="space-y-6">
		<SectionHeading title="Recent orders" action={viewAll} />
		{orders.length === 0 ? (
			<p className="text-sm text-muted-foreground">
				No orders yet.{" "}
				<Link href="/shop" className="text-foreground underline underline-offset-4 hover:text-primary">
					Browse the shop
				</Link>
			</p>
		) : (
			<ul>
				{orders.map((order) => (
					<li
						key={order.id}
						className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 border-b border-border py-4 sm:grid-cols-[1fr_auto_auto]"
					>
						<div className="min-w-0 space-y-1.5">
							<p className="truncate font-mono text-[13px] uppercase tracking-[0.02em]">{order.orderId}</p>
							<p className="label">
								{format(new Date(order.createdAt), "d MMM yyyy")} · {order.items.length}{" "}
								{order.items.length === 1 ? "item" : "items"}
							</p>
						</div>
						<StatusBadge status={order.status} className="order-last sm:order-none" />
						<p className="text-right font-mono text-[13px] tabular-nums">
							{formatNaira(toKobo(order.totalAmount))}
						</p>
					</li>
				))}
			</ul>
		)}
	</section>
)
