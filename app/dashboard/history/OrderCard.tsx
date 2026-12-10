import Link from "next/link"
import { format } from "date-fns"
import { ChevronRight } from "lucide-react"
import type { FullOrder } from "@/db/models/order"
import { formatNaira, toKobo } from "@/lib/money"
import { StatusBadge } from "@/components/dashboard/StatusBadge"

type OrderItemCardProps = {
	order: FullOrder
}

/** One order in the list; opens the order's own page. */
export function OrderItemCard({ order }: OrderItemCardProps) {
	const itemCount = order.items?.length || 0

	return (
		<Link
			href={`/dashboard/history/${order.orderId}`}
			className="group grid w-full grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 border-b border-border px-1 py-5 text-left transition-colors hover:bg-accent/50 focus-visible:bg-accent/50 focus-visible:outline-offset-[-2px] md:grid-cols-[minmax(0,2fr)_1fr_auto_1fr_auto] md:px-4"
		>
			<div className="min-w-0 space-y-1.5">
				<p className="truncate font-mono text-[13px] uppercase tracking-[0.02em]">{order.orderId}</p>
				<p className="label">{format(new Date(order.createdAt), "d MMM yyyy, HH:mm")}</p>
			</div>
			<p className="label hidden md:block">
				{itemCount} {itemCount === 1 ? "item" : "items"}
			</p>
			<StatusBadge status={order.status} className="order-last md:order-none" />
			<p className="text-right font-mono text-[14px] tabular-nums">{formatNaira(toKobo(order.totalAmount))}</p>
			<ChevronRight
				aria-hidden
				className="hidden size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary md:block"
				strokeWidth={1.5}
			/>
		</Link>
	)
}
