"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLink, Loader2, Mail } from "lucide-react"
import { toast } from "sonner"
import { getBulkRequest, updateBulkRequestStatus } from "@/actions/requests"
import type { BulkRequestStatusEnum } from "@/db/models/request"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/useAuth"
import { estimateRequestTotal } from "@/lib/bulk-request"
import { formatNaira } from "@/lib/money"
import { ActionError, unwrap } from "@/lib/unwrap"
import { queryKeys } from "@/lib/query-keys"
import { cn } from "@/lib/utils"
import { DetailHeader } from "@/components/dashboard/DetailHeader"
import { EmptyState } from "@/components/dashboard/EmptyState"
import { ListSkeleton } from "@/components/dashboard/ListSkeleton"
import { RestrictedAccess } from "@/components/dashboard/RestrictedAccess"
import { SectionHeading } from "@/components/dashboard/SectionHeading"
import { StatusBadge } from "@/components/dashboard/StatusBadge"
import { SummaryBlock } from "./SummaryBlock"

const STATUSES: BulkRequestStatusEnum[] = ["pending", "processing", "completed", "failed", "cancelled"]
const ACTION = "h-12 gap-2 rounded-none font-mono text-[11px] uppercase tracking-[0.08em]"
const BACK = { href: "/dashboard/requests", label: "Requests" }

/** Staff: one bulk request, its estimate, contact links and status. Always read fresh. */
export function RequestDetail({ id }: { id: string }) {
	const { isStaff } = useAuth()
	const queryClient = useQueryClient()

	const { data: request, isPending, error } = useQuery({
		queryKey: queryKeys.dashboard.requests.detail(id),
		queryFn: async () => unwrap(await getBulkRequest(id)),
		enabled: !!isStaff,
		staleTime: 0,
	})

	const statusUpdate = useMutation({
		mutationFn: async (status: BulkRequestStatusEnum) => {
			const res = await updateBulkRequestStatus(id, status)
			if (!res.success) throw new ActionError(res.message, res.error_code)
			return res.message
		},
		onSuccess: (message) => {
			toast.success(message)
			// `requests.all` is the prefix of the list and this detail key.
			void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.requests.all })
		},
		onError: (err) => toast.error(err.message),
	})

	if (!isStaff) return <RestrictedAccess message="This page is for staff only." />
	if (isPending) return <ListSkeleton rows={4} />
	if (error || !request) {
		return (
			<EmptyState
				title="Request not found"
				description={error?.message ?? "It may have been removed."}
				action={{ label: "Back to requests", href: BACK.href }}
			/>
		)
	}

	const estimate = estimateRequestTotal(request)
	const email = request.user.email ?? ""

	const copyEmail = async () => {
		try {
			await navigator.clipboard.writeText(email)
			toast.success("Email copied")
		} catch {
			toast.error("Couldn't copy the email")
		}
	}

	return (
		<div className="mx-auto max-w-3xl space-y-10">
			<DetailHeader
				backHref={BACK.href}
				backLabel={BACK.label}
				title={request.requestId}
				actions={<StatusBadge status={request.status} />}
			/>

			<div className="grid grid-cols-1 gap-px border border-border bg-border md:grid-cols-3">
				<SummaryBlock
					label="Product"
					value={request.productSize.product.name}
					subValue={`Size ${request.productSize.size}`}
				/>
				<SummaryBlock label="Customer" value={request.user.name ?? "Customer"} subValue={email || "No email"} />
				<SummaryBlock
					label="Estimated total"
					value={formatNaira(estimate.total)}
					subValue={`${estimate.quantity} × ${formatNaira(estimate.unit)}`}
				/>
			</div>

			<section className="space-y-4">
				<SectionHeading title="Contact" />
				<div className="flex flex-col gap-3 sm:flex-row">
					<Button variant="outline" className={cn(ACTION, "flex-1")} disabled={!email} onClick={copyEmail}>
						<Mail className="size-3.5" strokeWidth={1.5} /> Copy email
					</Button>
					<Button variant="outline" asChild className={cn(ACTION, "flex-1")}>
						<a href={`mailto:${email}?subject=${encodeURIComponent(`Follow up on Request ${request.requestId}`)}`}>
							<ExternalLink className="size-3.5" strokeWidth={1.5} /> Write email
						</a>
					</Button>
				</div>
			</section>

			<section className="space-y-4">
				<SectionHeading title="Status" />
				<div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
					{STATUSES.map((status) => {
						const current = request.status === status
						return (
							<button
								key={status}
								type="button"
								aria-pressed={current}
								disabled={statusUpdate.isPending || current}
								onClick={() => statusUpdate.mutate(status)}
								className={cn(
									"flex h-11 items-center justify-center border font-mono text-[11px] uppercase tracking-[0.08em] transition-colors disabled:cursor-default",
									current
										? "border-primary bg-primary text-primary-foreground"
										: "border-border hover:border-foreground disabled:opacity-50",
								)}
							>
								{statusUpdate.isPending && !current ? (
									<Loader2 className="size-3.5 animate-spin" aria-label="Saving" />
								) : (
									status
								)}
							</button>
						)
					})}
				</div>
			</section>
		</div>
	)
}
