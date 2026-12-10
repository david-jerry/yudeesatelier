"use client"

import * as React from "react"
import { useQueryClient } from "@tanstack/react-query"
import {
	Star,
	CheckCircle2,
	XCircle,
	Trash2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
	getReviews,
	approveReview,
	rejectReview,
	deleteReview,
} from "@/actions/reviews"
import { ResponsiveModal } from "@/components/common/ResponsiveModal"
import { useAuth } from "@/hooks/useAuth"
import { useDashboardList } from "@/hooks/useDashboardList"
import { queryKeys } from "@/lib/query-keys"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import type { FullReview } from "@/db/models/reviews"
import { ListHeader } from "@/components/dashboard/ListHeader"
import { ListBody } from "@/components/dashboard/ListBody"
import { ListSkeleton } from "@/components/dashboard/ListSkeleton"
import { RestrictedAccess } from "@/components/dashboard/RestrictedAccess"
import { ListRow, ListRows } from "@/components/dashboard/ListRow"
import { Meta } from "@/components/dashboard/Meta"
import { StatusBadge } from "@/components/dashboard/StatusBadge"

export function ReviewsList() {
	const [selectedReview, setSelectedReview] = React.useState<
		FullReview | undefined
	>(undefined)
	const [isMutating, setIsMutating] = React.useState(false)

	const { isStaff, isAdmin } = useAuth()
	const queryClient = useQueryClient()

	const list = useDashboardList({
		queryKey: queryKeys.dashboard.reviews.list,
		fetchPage: getReviews,
		enabled: !!isStaff,
	})
	const allReviews = list.items

	// ────────────────────────────────────────────────
	// Action Handlers
	// ────────────────────────────────────────────────
	const handleApprovalToggle = async (id: string, approve: boolean) => {
		setIsMutating(true)
		try {
			const action = approve ? approveReview : rejectReview
			const res = await action(id)
			if (res.success) {
				toast.success(res.message)
				queryClient.invalidateQueries({
					queryKey: queryKeys.dashboard.reviews.all,
				})
				setSelectedReview(undefined)
			} else {
				toast.error(res.message)
			}
		} finally {
			setIsMutating(false)
		}
	}

	const handleDelete = async (id: string) => {
		setIsMutating(true)
		try {
			const res = await deleteReview(id)
			if (res.success) {
				toast.success("Review deleted")
				queryClient.invalidateQueries({
					queryKey: queryKeys.dashboard.reviews.all,
				})
				setSelectedReview(undefined)
			}
		} finally {
			setIsMutating(false)
		}
	}

	if (!isStaff)
		return <RestrictedAccess message="This page is for staff only." />

	return (
		<div className="space-y-10">
			<ListHeader
				eyebrow="Studio"
				title="Reviews"
				description="Approve or hide customer reviews"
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
						<ListRow key={r.id} onClick={() => setSelectedReview(r)}>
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

			{/* Moderation Modal */}
			<ResponsiveModal
				open={!!selectedReview}
				onOpenChange={(open) => !open && setSelectedReview(undefined)}
				title="Review"
				description="Choose whether this review shows on the product page."
				size="xl"
			>
				{selectedReview && (
					<div className="space-y-8 pb-6">
						<blockquote className="border-l-2 border-primary pl-5 font-heading text-xl leading-snug">
							{selectedReview.comment || "No written review."}
						</blockquote>

						<div className="grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-4">
							<Meta label="Status" className="bg-background p-4">
								<StatusBadge
									status={selectedReview.approved ? "approved" : "hidden"}
									label={selectedReview.approved ? "Live" : "Hidden"}
								/>
							</Meta>
							<Meta label="Rating" className="bg-background p-4">
								{selectedReview.rating}/5
							</Meta>
							<Meta label="Author" className="bg-background p-4">
								{selectedReview.user?.name ?? selectedReview.userId}
							</Meta>
							<Meta label="Date" className="bg-background p-4">
								{new Date(selectedReview.createdAt).toLocaleDateString()}
							</Meta>
						</div>

						<div className="flex flex-col gap-3 border-t border-border pt-6">
							<div className="flex flex-col gap-3 sm:flex-row">
								{!selectedReview.approved ? (
									<>
										<Button
											className={cn(ACTION, "flex-1")}
											disabled={isMutating}
											onClick={() => handleApprovalToggle(selectedReview.id, true)}
										>
											<CheckCircle2 className="size-4" strokeWidth={1.5} />
											{isMutating ? "Saving" : "Approve"}
										</Button>
										<Button
											variant="outline"
											className={cn(ACTION, "flex-1")}
											disabled={isMutating}
											onClick={() => handleApprovalToggle(selectedReview.id, false)}
										>
											<XCircle className="size-4" strokeWidth={1.5} />
											{isMutating ? "Saving" : "Keep hidden"}
										</Button>
									</>
								) : (
									<Button
										variant="outline"
										className={cn(ACTION, "flex-1")}
										disabled={isMutating}
										onClick={() => handleApprovalToggle(selectedReview.id, false)}
									>
										<XCircle className="size-4" strokeWidth={1.5} />
										{isMutating ? "Saving" : "Hide review"}
									</Button>
								)}
							</div>

							{isAdmin && (
								<Button
									variant="outline"
									className={cn(ACTION, "w-full border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive")}
									disabled={isMutating}
									onClick={() => handleDelete(selectedReview.id)}
								>
									<Trash2 className="size-4" strokeWidth={1.5} /> Delete review
								</Button>
							)}
						</div>
					</div>
				)}
			</ResponsiveModal>
		</div>
	)
}

const ACTION = "h-12 gap-2 rounded-none font-mono text-[11px] uppercase tracking-[0.08em]"

function Stars({ rating }: { rating: number }) {
	return (
		<span className="flex gap-0.5" aria-hidden>
			{Array.from({ length: 5 }, (_, i) => (
				<Star
					key={i}
					className={cn("size-3", i < rating ? "fill-primary text-primary" : "text-border")}
					strokeWidth={1.5}
				/>
			))}
		</span>
	)
}
