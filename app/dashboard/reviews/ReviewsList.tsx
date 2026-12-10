"use client"

import * as React from "react"
import { useQueryClient } from "@tanstack/react-query"
import {
	Star,
	CheckCircle2,
	XCircle,
	Trash2,
	MessageSquareQuote,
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
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import type { FullReview } from "@/db/models/reviews"
import { ListHeader } from "@/components/dashboard/ListHeader"
import { ListBody } from "@/components/dashboard/ListBody"
import { ListSkeleton } from "@/components/dashboard/ListSkeleton"
import { RestrictedAccess } from "@/components/dashboard/RestrictedAccess"

export function ReviewRegistry() {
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
				toast.success("Review purged from archives")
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
		<div className="container mx-auto px-6 py-10 space-y-10">
			<ListHeader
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
					<div className="grid grid-cols-1 border-t border-border/40">
						{allReviews.map((r) => (
							<div
								key={r.id}
								onClick={() => setSelectedReview(r)}
								className="group flex flex-col md:flex-row items-center gap-10 py-12 px-6 hover:bg-muted/5 transition-all border-b border-border/40 cursor-pointer"
							>
								{/* ... (Review Item Content) */}
								<div className="flex flex-col items-center gap-2">
									<div className="text-4xl font-serif italic text-primary/80 group-hover:text-primary transition-colors">
										{r.rating}.0
									</div>
									<div className="flex gap-0.5">
										{[...Array(5)].map((_, i) => (
											<Star
												key={i}
												className={cn(
													"h-2.5 w-2.5",
													i < r.rating
														? "fill-primary text-primary"
														: "text-muted-foreground/20",
												)}
											/>
										))}
									</div>
								</div>

								<div className="flex-1 space-y-3 text-center md:text-left">
									<div className="flex items-center justify-center md:justify-start gap-3">
										<Avatar className="h-6 w-6 border border-border/40 grayscale group-hover:grayscale-0">
											<AvatarImage
												src={r.user?.image ?? undefined}
											/>
											<AvatarFallback className="text-[8px] font-mono">
												{r.user?.name
													?.substring(0, 2)
													.toUpperCase()}
											</AvatarFallback>
										</Avatar>
										<span className="text-[10px] font-mono tracking-widest uppercase opacity-60">
											{r.user?.name}
										</span>
										{!r.approved && (
											<Badge
												variant="outline"
												className="rounded-none text-[8px] border-amber-500/50 text-amber-600 bg-amber-50/5"
											>
												PENDING APPROVAL
											</Badge>
										)}
									</div>
									<p className="text-xl font-serif italic tracking-tight leading-snug max-w-2xl text-muted-foreground group-hover:text-foreground transition-colors">
										&ldquo;
										{r.comment ||
											"No written feedback provided."}
										&rdquo;
									</p>
								</div>

								<div className="hidden lg:block">
									<StatItem
										label="Captured"
										value={new Date(
											r.createdAt,
										).toLocaleDateString(undefined, {
											month: "short",
											day: "numeric",
											year: "numeric",
										})}
									/>
								</div>

								<Button
									variant="ghost"
									size="icon"
									className="opacity-0 group-hover:opacity-100 transition-opacity"
								>
									<MessageSquareQuote className="h-4 w-4" />
								</Button>
							</div>
						))}
					</div>
			</ListBody>

			{/* Moderation Modal */}
			<ResponsiveModal
				open={!!selectedReview}
				onOpenChange={(open) => !open && setSelectedReview(undefined)}
				title="Review Moderation"
				description="Determine the visibility of this submission in the public storefront."
				size="xl"
			>
				{selectedReview && (
					<div className="space-y-8 py-6">
						<div className="p-8 border border-border/40 bg-muted/5 italic font-serif text-2xl text-center">
							&ldquo;{selectedReview.comment}&rdquo;
						</div>

						<div className="grid grid-cols-2 gap-px bg-border/40 border border-border/40">
							<div className="bg-background p-6 text-center">
								<p className="text-[9px] uppercase tracking-widest text-muted-foreground mb-2">
									Verdict
								</p>
								<Badge
									variant={
										selectedReview.approved
											? "default"
											: "outline"
									}
									className="rounded-none font-mono"
								>
									{selectedReview.approved
										? "APPROVED"
										: "HIDDEN"}
								</Badge>
							</div>
							<div className="bg-background p-6 text-center">
								<p className="text-[9px] uppercase tracking-widest text-muted-foreground mb-2">
									Author ID
								</p>
								<p className="font-mono text-[10px] truncate px-4">
									{selectedReview.userId}
								</p>
							</div>
						</div>

						<div className="flex flex-col gap-3 pt-6 border-t border-border/40">
							<div className="flex flex-col sm:flex-row gap-3">
								{!selectedReview.approved ? (
									<>
										<Button
											className="flex-1 rounded-none h-12 gap-2"
											disabled={isMutating}
											onClick={() =>
												handleApprovalToggle(
													selectedReview.id,
													true,
												)
											}
										>
											<CheckCircle2 className="h-4 w-4" />
											{isMutating
												? "Processing..."
												: "Authorize Release"}
										</Button>
										<Button
											variant="outline"
											className="flex-1 rounded-none h-12 gap-2"
											disabled={isMutating}
											onClick={() =>
												handleApprovalToggle(
													selectedReview.id,
													false,
												)
											}
										>
											<XCircle className="h-4 w-4" />
											{isMutating
												? "Processing..."
												: "Dismiss Submission"}
										</Button>
									</>
								) : (
									<Button
										variant="outline"
										className="flex-1 rounded-none h-12 gap-2"
										disabled={isMutating}
										onClick={() =>
											handleApprovalToggle(
												selectedReview.id,
												false,
											)
										}
									>
										<XCircle className="h-4 w-4" />
										{isMutating
											? "Processing..."
											: "Retract from Public"}
									</Button>
								)}
							</div>

							{isAdmin && (
								<Button
									variant="outline"
									className="w-full rounded-none h-12 gap-2 text-destructive hover:bg-destructive/10 border-destructive/20"
									disabled={isMutating}
									onClick={() =>
										handleDelete(selectedReview.id)
									}
								>
									<Trash2 className="h-4 w-4" /> Purge Review
									from Database
								</Button>
							)}
						</div>
					</div>
				)}
			</ResponsiveModal>
		</div>
	)
}

function StatItem({ label, value }: { label: string; value: string }) {
	return (
		<div className="flex flex-col items-end min-w-32">
			<span className="text-[9px] uppercase tracking-widest text-muted-foreground/60 mb-1">
				{label}
			</span>
			<span className="text-xs font-mono tracking-tight uppercase">
				{value}
			</span>
		</div>
	)
}
