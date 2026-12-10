"use client"

import { useQuery } from "@tanstack/react-query"
import { getWishlist } from "@/actions/wishlist"
import { Skeleton } from "@/components/ui/skeleton"
import { FullWishlistItem } from "@/db/models/wishlist"
import { ListHeader } from "@/components/dashboard/ListHeader"
import { EmptyState } from "@/components/dashboard/EmptyState"
import { WishlistCard } from "./WishlistCard"

const GRID = "grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6"

export function WishlistList() {
	const { data: response, isLoading } = useQuery({
		queryKey: ["wishlist"],
		queryFn: () => getWishlist(),
	})

	const items: FullWishlistItem[] = response?.data || []

	return (
		<div className="space-y-10">
			<ListHeader
				eyebrow="Your account"
				title="Saved"
				description={isLoading ? "Loading" : `${items.length} ${items.length === 1 ? "piece" : "pieces"}`}
			/>

			{isLoading ? (
				<div aria-busy="true" aria-label="Loading" className={GRID}>
					{Array.from({ length: 4 }, (_, i) => (
						<div key={i} className="space-y-3">
							<Skeleton className="aspect-4/5 w-full rounded-none bg-muted" />
							<Skeleton className="h-4 w-3/4 rounded-none bg-muted" />
							<Skeleton className="h-3 w-1/3 rounded-none bg-muted" />
						</div>
					))}
				</div>
			) : items.length < 1 ? (
				<EmptyState
					title="Nothing saved yet"
					description="Tap the heart on any piece and it will wait for you here."
					action={{ label: "Browse the shop", href: "/shop" }}
				/>
			) : (
				<div className={GRID}>
					{items.map((item) => (
						<WishlistCard key={item.id} wishlistItem={item} />
					))}
				</div>
			)}
		</div>
	)
}
