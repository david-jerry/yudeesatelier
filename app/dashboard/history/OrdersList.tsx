"use client"

import React, { useState } from "react"
import { useOrders } from "@/hooks/useOrder"
import { useAuth } from "@/hooks/useAuth"
import { cn } from "@/lib/utils"
import { ListHeader } from "@/components/dashboard/ListHeader"
import { ListSkeleton } from "@/components/dashboard/ListSkeleton"
import { EmptyState } from "@/components/dashboard/EmptyState"
import { LoadMoreButton } from "@/components/dashboard/LoadMoreButton"
import { ListRows } from "@/components/dashboard/ListRow"
import { OrderItemCard } from "./OrderCard"

const STATUS_FILTERS = ["all", "pending", "paid", "processing", "shipped", "delivered", "cancelled", "failed"]

export default function OrderListPage() {
	// Staff and admins see every order; shoppers see their own.
	const { isAdmin: isAdminUser, isStaff } = useAuth()
	const isAdmin = isAdminUser || isStaff
	const [searchTerm, setSearchTerm] = useState<string | undefined>(undefined)
	const [activeStatus, setActiveStatus] = useState("all")
	const { data, fetchNextPage, hasNextPage, isFetchingNextPage, status } = useOrders({
		limit: 12,
		isAdmin,
		search: isAdmin ? searchTerm : undefined,
		status: isAdmin ? (activeStatus === "all" ? undefined : activeStatus) : undefined,
	})

	const allOrders = data?.pages.flatMap((page) => page.records) ?? []
	const isFiltered = isAdmin && (Boolean(searchTerm) || activeStatus !== "all")

	return (
		<div className="space-y-10">
			<div className="space-y-6">
				<ListHeader
					eyebrow={isAdmin ? "Studio" : "Your account"}
					title="Orders"
					search={
						isAdmin
							? { value: searchTerm ?? "", onChange: setSearchTerm, placeholder: "Search order number" }
							: undefined
					}
				/>

				{isAdmin && (
					<div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
						{STATUS_FILTERS.map((s) => (
							<button
								key={s}
								type="button"
								aria-pressed={activeStatus === s}
								onClick={() => setActiveStatus(s)}
								className={cn(
									"h-9 border px-3 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors",
									activeStatus === s
										? "border-primary bg-primary text-primary-foreground"
										: "border-border text-muted-foreground hover:border-foreground hover:text-foreground",
								)}
							>
								{s}
							</button>
						))}
					</div>
				)}
			</div>

			{status === "pending" ? (
				<ListSkeleton rows={6} />
			) : status === "error" ? (
				<EmptyState title="Couldn't load" description="Your orders didn't load. Refresh the page to try again." />
			) : allOrders.length < 1 ? (
				isFiltered ? (
					<EmptyState
						title="No matches"
						description="No orders match these filters."
						action={{
							label: "Clear filters",
							onClick: () => {
								setSearchTerm("")
								setActiveStatus("all")
							},
						}}
					/>
				) : (
					<EmptyState
						title="No orders yet"
						description="When you place an order, you can follow it here."
						action={{ label: "Browse the shop", href: "/shop" }}
					/>
				)
			) : (
				<>
					<ListRows>
						{allOrders.map((order) => (
							<OrderItemCard key={order.orderId} order={order} />
						))}
					</ListRows>
					{hasNextPage && (
						<LoadMoreButton onClick={() => void fetchNextPage()} isLoading={isFetchingNextPage} />
					)}
				</>
			)}
		</div>
	)
}
