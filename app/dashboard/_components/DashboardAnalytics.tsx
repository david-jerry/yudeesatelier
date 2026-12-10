"use client"

import Link from "next/link"
import { format } from "date-fns"
import { useQuery } from "@tanstack/react-query"
import { getDashboardAnalytics } from "@/actions/analytics"
import { useAuth } from "@/hooks/useAuth"
import { formatNaira, toKobo } from "@/lib/money"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/dashboard/EmptyState"
import { SectionHeading } from "@/components/dashboard/SectionHeading"
import { StatusBadge } from "@/components/dashboard/StatusBadge"
import { ACCOUNT_LINKS, STUDIO_LINKS, canOpen } from "@/components/dashboard/links"
import { WishlistCard } from "../wishlist/_components/WishlistCard"
import { QuickLinks } from "./QuickLinks"
import { RecentOrders } from "./RecentOrders"
import { StatTile } from "./StatTile"

const STAT_GRID = "grid grid-cols-1 gap-px border border-border bg-border sm:grid-cols-3"

/** Dashboard landing: greeting, stat tiles, recent orders, saved pieces, quick links. */
export default function DashboardPage() {
	const { user, isAdmin, isStaff } = useAuth()
	const { data: stats, isLoading, isError, refetch } = useQuery({
		queryKey: ["dashboard-analytics"],
		queryFn: async () => {
			const res = await getDashboardAnalytics()
			if (!res.success) throw new Error(res.message || "Couldn't load your dashboard")
			return res.data
		},
		staleTime: 1000 * 60 * 5, // Consider data fresh for 5 minutes
	})

	const firstName = user?.name?.split(" ")[0]
	const role = isAdmin ? "Administrator" : isStaff ? "Staff" : "Customer"
	const accountLinks = ACCOUNT_LINKS.filter((link) => link.url !== "/dashboard")
	const studioLinks = STUDIO_LINKS.filter((link) => canOpen(link, { isAdmin, isStaff }))
	const lastOrder = stats?.recentOrders[0]

	return (
		<div className="space-y-14 md:space-y-20">
			<header className="space-y-4 border-b border-border pb-8">
				<p className="label">{role === "Customer" ? "Your account" : `${role} · Studio access`}</p>
				<h1 className="display text-5xl md:text-7xl">
					{firstName ? `Welcome back, ${firstName}` : "Welcome back"}
				</h1>
				<p className="max-w-xl text-[15px] leading-relaxed text-muted-foreground">
					Your orders, saved pieces and account in one place.
				</p>
			</header>

			{isLoading ? (
				<div aria-busy="true" aria-label="Loading" className={STAT_GRID}>
					{[0, 1, 2].map((i) => (
						<div key={i} className="flex min-h-40 flex-col justify-between bg-background p-6">
							<Skeleton className="h-3 w-24 rounded-none bg-muted" />
							<Skeleton className="h-12 w-32 rounded-none bg-muted" />
						</div>
					))}
				</div>
			) : isError || !stats ? (
				<EmptyState
					title="Couldn't load"
					description="Your summary didn't load. Check your connection and try again."
					action={{ label: "Try again", onClick: () => void refetch() }}
				/>
			) : (
				<>
					<div className={STAT_GRID}>
						<StatTile
							label="Paid to date"
							value={formatNaira(toKobo(stats.totalSpent))}
							note="Across all paid orders"
						/>
						<StatTile
							label="Latest order"
							value={lastOrder ? format(new Date(lastOrder.createdAt), "d MMM") : "None"}
							note={
								lastOrder ? (
									<StatusBadge status={lastOrder.status} />
								) : (
									<Link href="/shop" className="underline underline-offset-4 hover:text-primary">
										Browse the shop
									</Link>
								)
							}
						/>
						<StatTile label="Account" value={role} note={user?.email} />
					</div>

					<div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
						<div className="lg:col-span-7">
							<RecentOrders orders={stats.recentOrders} />
						</div>
						<section className="space-y-6 lg:col-span-5">
							<SectionHeading
								title="Recently saved"
								action={
									<Link
										href="/dashboard/wishlist"
										className="font-mono text-[11px] uppercase tracking-[0.08em] underline-offset-4 hover:text-primary hover:underline"
									>
										All saved
									</Link>
								}
							/>
							{stats.recentWishlist.length === 0 ? (
								<p className="text-sm text-muted-foreground">
									Nothing saved yet. Tap the heart on any piece to keep it here.
								</p>
							) : (
								<div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3">
									{stats.recentWishlist.map((item) => (
										<WishlistCard key={item.id} wishlistItem={item} />
									))}
								</div>
							)}
						</section>
					</div>
				</>
			)}

			<QuickLinks title="Your account" links={accountLinks} />
			{studioLinks.length > 0 && <QuickLinks title="Studio" links={studioLinks} />}
		</div>
	)
}
