"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { updateOrderStatus } from "@/actions/orders"
import type { Order } from "@/db/models/order"
import { ActionError } from "@/lib/unwrap"
import { queryKeys } from "@/lib/query-keys"
import { cn } from "@/lib/utils"
import { SectionHeading } from "@/components/dashboard/SectionHeading"

/** Paid orders move through fulfilment; unpaid orders can only be cancelled. */
const allowedStatuses = (isPaid: boolean) => (isPaid ? ["processing", "shipped", "delivered"] : ["cancelled"])

type OrderStatusControlsProps = {
	order: Pick<Order, "orderId" | "status" | "isPaid">
}

/** Staff: move an order to another status. */
export function OrderStatusControls({ order }: OrderStatusControlsProps) {
	const queryClient = useQueryClient()

	const { mutate, isPending } = useMutation({
		mutationFn: async (status: string) => {
			const res = await updateOrderStatus(order.orderId, status)
			if (!res.success) throw new ActionError(res.message, res.error_code)
			return res.message
		},
		onSuccess: (message) => {
			toast.success(message)
			// `orders.all` is the prefix of both the lists and this order's detail key.
			void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all })
		},
		onError: (error) => toast.error(error.message),
	})

	return (
		<section className="space-y-4">
			<SectionHeading title="Update status" />
			<div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
				{allowedStatuses(order.isPaid).map((status) => {
					const current = order.status === status
					return (
						<button
							key={status}
							type="button"
							disabled={isPending}
							aria-pressed={current}
							onClick={() => !current && mutate(status)}
							className={cn(
								"flex h-11 items-center justify-center border font-mono text-[11px] uppercase tracking-[0.08em] transition-colors disabled:opacity-50",
								current
									? "border-primary bg-primary text-primary-foreground"
									: "border-border hover:border-foreground",
							)}
						>
							{isPending ? <Loader2 className="size-3.5 animate-spin" aria-label="Saving" /> : status}
						</button>
					)
				})}
			</div>
		</section>
	)
}
