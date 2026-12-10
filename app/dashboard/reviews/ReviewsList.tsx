"use client"

import { getReviews } from "@/actions/reviews"
import { useAuth } from "@/hooks/useAuth"
import { useDashboardList } from "@/hooks/useDashboardList"
import { queryKeys } from "@/lib/query-keys"
import { ListHeader } from "@/components/dashboard/ListHeader"
import { ListBody } from "@/components/dashboard/ListBody"
import { ListSkeleton } from "@/components/dashboard/ListSkeleton"
import { RestrictedAccess } from "@/components/dashboard/RestrictedAccess"
import { ListRow, ListRows } from "@/components/dashboard/ListRow"
import { StatusBadge } from "@/components/dashboard/StatusBadge"
import { Stars } from "./Stars"

export function ReviewsList() {
	const { isStaff } = useAuth()

	const list = useDashboardList({
		queryKey: queryKeys.dashboard.reviews.list,
		fetchPage: getReviews,
		enabled: !!isStaff,
	})
	const allReviews = list.items

	if (!isStaff) return <RestrictedAccess message="This page is for staff only." />

	return (
		<div className="space-y-10">
			<ListHeader
				eyebrow="Studio"
				title="Reviews"
				search={{
					value: list.search,
					onChange: list.setSearch,
					placeholder: "Search reviews",
				}}
			/>

			<ListBody
				list={list}
				skeleton={<ListSkeleton />}
				empty={{
					title: "No reviews yet",
					description: "Customer reviews will appear here.",
					noun: "reviews",
				}}
			>
				<ListRows>
					{allReviews.map((r) => (
						<ListRow key={r.id} href={`/dashboard/reviews/${r.id}`}>
							<div className="flex w-24 shrink-0 flex-col gap-1.5">
								<span className="font-mono text-[13px] tabular-nums">{r.rating}/5</span>
								<Stars rating={r.rating} />
							</div>

							<div className="min-w-0 flex-1 space-y-2">
								<p className="label truncate">{r.user?.name ?? "Customer"}</p>
								<p className="line-clamp-2 text-[15px] leading-snug text-foreground">
									{r.comment || "No written review."}
								</p>
							</div>

							<div className="flex items-center justify-between gap-6 md:justify-end">
								<span className="label tabular-nums">
									{new Date(r.createdAt).toLocaleDateString(undefined, {
										month: "short",
										day: "numeric",
										year: "numeric",
									})}
								</span>
								<StatusBadge
									status={r.approved ? "approved" : "pending"}
									label={r.approved ? "Live" : "Pending"}
									className="w-20 justify-center"
								/>
							</div>
						</ListRow>
					))}
				</ListRows>
			</ListBody>
		</div>
	)
}
