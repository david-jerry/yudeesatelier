"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { CheckCircle2, Trash2, XCircle } from "lucide-react"
import { toast } from "sonner"
import { approveReview, deleteReview, getReview, rejectReview } from "@/actions/reviews"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/useAuth"
import { ActionError, unwrap } from "@/lib/unwrap"
import { queryKeys } from "@/lib/query-keys"
import { cn } from "@/lib/utils"
import { DetailHeader } from "@/components/dashboard/DetailHeader"
import { EmptyState } from "@/components/dashboard/EmptyState"
import { ListSkeleton } from "@/components/dashboard/ListSkeleton"
import { Meta } from "@/components/dashboard/Meta"
import { RestrictedAccess } from "@/components/dashboard/RestrictedAccess"
import { StatusBadge } from "@/components/dashboard/StatusBadge"
import { Stars } from "./Stars"

const ACTION = "h-12 gap-2 rounded-none font-mono text-[11px] uppercase tracking-[0.08em]"
const BACK = { href: "/dashboard/reviews", label: "Reviews" }

/** Staff: read one review, publish or hide it; admins can delete it. Always read fresh. */
export function ReviewDetail({ id }: { id: string }) {
	const router = useRouter()
	const queryClient = useQueryClient()
	const { isStaff, isAdmin } = useAuth()

	const { data: review, isPending, error } = useQuery({
		queryKey: queryKeys.dashboard.reviews.detail(id),
		queryFn: async () => unwrap(await getReview(id)),
		enabled: !!isStaff,
		staleTime: 0,
	})

	const approval = useMutation({
		mutationFn: async (approve: boolean) => {
			const res = await (approve ? approveReview(id) : rejectReview(id))
			if (!res.success) throw new ActionError(res.message, res.error_code)
			return res.message
		},
		onSuccess: (message) => {
			toast.success(message)
			// `reviews.all` is the prefix of the list and this detail key.
			void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.reviews.all })
		},
		onError: (err) => toast.error(err.message),
	})

	const removal = useMutation({
		mutationFn: async () => {
			const res = await deleteReview(id)
			if (!res.success) throw new ActionError(res.message, res.error_code)
			return res.message
		},
		onSuccess: (message) => {
			toast.success(message)
			router.push(BACK.href)
			// Mark stale without refetching the deleted review; the list refetches on mount.
			void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.reviews.all, refetchType: "none" })
		},
		onError: (err) => toast.error(err.message),
	})

	if (!isStaff) return <RestrictedAccess message="This page is for staff only." />
	if (isPending) return <ListSkeleton rows={4} />
	if (error || !review) {
		return (
			<EmptyState
				title="Review not found"
				description={error?.message ?? "It may have been deleted."}
				action={{ label: "Back to reviews", href: BACK.href }}
			/>
		)
	}

	const busy = approval.isPending || removal.isPending || removal.isSuccess

	return (
		<div className="mx-auto max-w-3xl space-y-10">
			<DetailHeader
				backHref={BACK.href}
				backLabel={BACK.label}
				title="Review"
				actions={<Stars rating={review.rating} />}
			/>

			<blockquote className="border-l-2 border-primary pl-5 font-heading text-xl leading-snug">
				{review.comment || "No written review."}
			</blockquote>

			<div className="grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-4">
				<Meta label="Status" className="bg-background p-4">
					<StatusBadge
						status={review.approved ? "approved" : "hidden"}
						label={review.approved ? "Live" : "Hidden"}
					/>
				</Meta>
				<Meta label="Rating" className="bg-background p-4">
					{review.rating}/5
				</Meta>
				<Meta label="Author" className="bg-background p-4">
					{review.user?.name ?? review.userId}
				</Meta>
				<Meta label="Date" className="bg-background p-4">
					{new Date(review.createdAt).toLocaleDateString()}
				</Meta>
			</div>

			<div className="flex flex-col gap-3 border-t border-border pt-6">
				<div className="flex flex-col gap-3 sm:flex-row">
					{!review.approved && (
						<Button className={cn(ACTION, "flex-1")} disabled={busy} onClick={() => approval.mutate(true)}>
							<CheckCircle2 className="size-4" strokeWidth={1.5} />
							{approval.isPending ? "Saving" : "Approve"}
						</Button>
					)}
					<Button
						variant="outline"
						className={cn(ACTION, "flex-1")}
						disabled={busy}
						onClick={() => approval.mutate(false)}
					>
						<XCircle className="size-4" strokeWidth={1.5} />
						{approval.isPending ? "Saving" : review.approved ? "Hide review" : "Keep hidden"}
					</Button>
				</div>

				{isAdmin && (
					<Button
						variant="outline"
						className={cn(ACTION, "w-full border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive")}
						disabled={busy}
						onClick={() => removal.mutate()}
					>
						<Trash2 className="size-4" strokeWidth={1.5} /> Delete review
					</Button>
				)}
			</div>
		</div>
	)
}
