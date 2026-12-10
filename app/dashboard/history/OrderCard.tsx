"use client"

import React, { useState } from "react"
import { format } from "date-fns"
import { ChevronRight, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { ResponsiveModal } from "@/components/common/ResponsiveModal"
import { FullOrder, OrderItem } from "@/db/models/order"
import { updateOrderStatus } from "@/actions/orders"
import { toast } from "sonner"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { formatNaira, toKobo } from "@/lib/money"
import { Meta } from "@/components/dashboard/Meta"
import { SectionHeading } from "@/components/dashboard/SectionHeading"
import { StatusBadge } from "@/components/dashboard/StatusBadge"

interface OrderItemCardProps {
	order: FullOrder
	isAdmin?: boolean
}

const naira = (value: string) => formatNaira(toKobo(value))

export function OrderItemCard({ order, isAdmin = false }: OrderItemCardProps) {
	const [open, setOpen] = useState(false)
	const queryClient = useQueryClient()
	const isPaid = order.isPaid
	const itemCount = order.items?.length || 0

	// TanStack Mutation for updating order status
	const { mutate: updateStatus, isPending } = useMutation({
		mutationFn: async (newStatus: string) => {
			const res = await updateOrderStatus(order.orderId, newStatus)
			if (!res.success) throw new Error(res.message)
			return res
		},
		onSuccess: (res) => {
			toast.success(res.message)
			// Invalidate the orders list to trigger a refetch
			// Replace "orders" with your specific query key
			queryClient.invalidateQueries({ queryKey: ["orders"] })
			// Optional: Invalidate specific user cache if you have one
			queryClient.invalidateQueries({
				queryKey: ["user_orders", order.userId],
			})
		},
		onError: (error: Error) => {
			toast.error(error.message)
		},
	})

	const handleStatusUpdate = (newStatus: string) => {
		if (order.status === newStatus) return
		updateStatus(newStatus)
	}

	return (
		<ResponsiveModal
			open={open}
			onOpenChange={setOpen}
			title={`Order ${order.orderId}`}
			description={`Placed ${format(new Date(order.createdAt), "d MMMM yyyy, HH:mm")}`}
			size="lg"
			trigger={
				<button
					type="button"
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
					<p className="text-right font-mono text-[14px] tabular-nums">{naira(order.totalAmount)}</p>
					<ChevronRight
						aria-hidden
						className="hidden size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary md:block"
						strokeWidth={1.5}
					/>
				</button>
			}
		>
			<div className="space-y-10 pb-6">
				<div className="grid grid-cols-3 gap-px border border-border bg-border">
					<Meta label="Status" className="bg-background p-4">
						<StatusBadge status={order.status} />
					</Meta>
					<Meta label="Payment" className="bg-background p-4">
						{isPaid ? "Paid" : "Not paid"}
					</Meta>
					<Meta label="Items" className="bg-background p-4">
						{itemCount}
					</Meta>
				</div>

				{isAdmin && (
					<section className="space-y-4">
						<SectionHeading title="Update status" />
						<div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
							{(isPaid ? ["processing", "shipped", "delivered"] : ["cancelled"]).map((status) => (
								<button
									key={status}
									type="button"
									disabled={isPending}
									aria-pressed={order.status === status}
									onClick={() => handleStatusUpdate(status)}
									className={cn(
										"flex h-11 items-center justify-center border font-mono text-[11px] uppercase tracking-[0.08em] transition-colors disabled:opacity-50",
										order.status === status
											? "border-primary bg-primary text-primary-foreground"
											: "border-border hover:border-foreground",
									)}
								>
									{isPending ? <Loader2 className="size-3.5 animate-spin" aria-label="Saving" /> : status}
								</button>
							))}
						</div>
					</section>
				)}

				<OrderDetailsView order={order} />
			</div>
		</ResponsiveModal>
	)
}

function OrderDetailsView({ order }: { order: FullOrder }) {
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
						{order.items?.map((item: OrderItem, i: number) => (
							<tr key={i} className="border-b border-border">
								<td className="max-w-0 truncate py-3 pr-4 font-mono text-[12px]">{item.productId}</td>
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
