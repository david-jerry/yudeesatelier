"use client"

import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { getOrder } from "@/actions/orders"
import { useAuth } from "@/hooks/useAuth"
import { unwrap } from "@/lib/unwrap"
import { queryKeys } from "@/lib/query-keys"
import { DetailHeader } from "@/components/dashboard/DetailHeader"
import { EmptyState } from "@/components/dashboard/EmptyState"
import { ListSkeleton } from "@/components/dashboard/ListSkeleton"
import { Meta } from "@/components/dashboard/Meta"
import { StatusBadge } from "@/components/dashboard/StatusBadge"
import { OrderDetailsView } from "./OrderDetailsView"
import { OrderStatusControls } from "./OrderStatusControls"

const BACK = { href: "/dashboard/history", label: "Orders" }

/** One order: summary, staff status controls, delivery and lines. Always read fresh. */
export function OrderDetailPage({ orderId }: { orderId: string }) {
	const { isAdmin, isStaff } = useAuth()
	const canManage = isAdmin || isStaff
	const { data: order, isPending, error } = useQuery({
		queryKey: queryKeys.orders.detail(orderId),
		queryFn: async () => unwrap(await getOrder(orderId)),
		staleTime: 0,
	})

	if (isPending) return <ListSkeleton rows={4} />
	if (error || !order) {
		return (
			<EmptyState
				title="Order not found"
				description={error?.message ?? "It may have been removed."}
				action={{ label: "Back to orders", href: BACK.href }}
			/>
		)
	}

	const itemCount = order.items.length

	return (
		<div className="mx-auto max-w-3xl space-y-10">
			<DetailHeader
				backHref={BACK.href}
				backLabel={BACK.label}
				eyebrow={format(new Date(order.createdAt), "d MMMM yyyy, HH:mm")}
				title={order.orderId}
			/>

			<div className="grid grid-cols-3 gap-px border border-border bg-border">
				<Meta label="Status" className="bg-background p-4">
					<StatusBadge status={order.status} />
				</Meta>
				<Meta label="Payment" className="bg-background p-4">
					{order.isPaid ? "Paid" : "Not paid"}
				</Meta>
				<Meta label="Items" className="bg-background p-4">
					{itemCount}
				</Meta>
			</div>

			{canManage && <OrderStatusControls order={order} />}

			<OrderDetailsView order={order} />
		</div>
	)
}
