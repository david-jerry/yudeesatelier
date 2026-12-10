"use client"

import * as React from "react"
import { useQueryClient } from "@tanstack/react-query"
import { Loader2, ExternalLink, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { queryKeys } from "@/lib/query-keys"

import { getBulkRequests, updateBulkRequestStatus } from "@/actions/requests"
import { ResponsiveModal } from "@/components/common/ResponsiveModal"
import { useAuth } from "@/hooks/useAuth"
import { useDashboardList } from "@/hooks/useDashboardList"
import { BulkRequestStatusEnum, FullBulkRequest } from "@/db/models/request"
import { ListHeader } from "@/components/dashboard/ListHeader"
import { ListBody } from "@/components/dashboard/ListBody"
import { ListSkeleton } from "@/components/dashboard/ListSkeleton"
import { ListRow, ListRows } from "@/components/dashboard/ListRow"
import { Meta } from "@/components/dashboard/Meta"
import { RestrictedAccess } from "@/components/dashboard/RestrictedAccess"
import { SectionHeading } from "@/components/dashboard/SectionHeading"
import { StatusBadge } from "@/components/dashboard/StatusBadge"
import { formatNaira, toKobo } from "@/lib/money"

export function RequestsList() {
	const [selectedRequest, setSelectedRequest] = React.useState<
		FullBulkRequest | undefined
	>(undefined)
	const [isUpdating, setIsUpdating] = React.useState(false)

	const { isStaff } = useAuth()
	const queryClient = useQueryClient()

	const list = useDashboardList({
		queryKey: queryKeys.dashboard.requests.list,
		fetchPage: getBulkRequests,
		enabled: !!isStaff,
	})
	const allRequests = list.items

	// ────────────────────────────────────────────────
	// Utilities & Handlers
	// ────────────────────────────────────────────────
	const copyToClipboard = (text: string, label: string) => {
		navigator.clipboard.writeText(text)
		toast.success(`${label} copied`)
	}

	const handleStatusUpdate = async (
		id: string,
		status: BulkRequestStatusEnum,
	) => {
		setIsUpdating(true)
		const res = await updateBulkRequestStatus(id, status)
		if (res.success) {
			toast.success(res.message)
			queryClient.invalidateQueries({
				queryKey: queryKeys.dashboard.requests.all,
			})
			setSelectedRequest(undefined)
		} else {
			toast.error(res.message)
		}
		setIsUpdating(false)
	}

	if (!isStaff) return <RestrictedAccess message="This page is for staff only." />

	return (
		<div className="space-y-10">
			<ListHeader eyebrow="Studio" title="Requests" description="Bulk and custom orders" />

			<ListBody
				list={list}
				skeleton={<ListSkeleton />}
				empty={{
					title: "No requests yet",
					description: "Bulk and custom order requests will appear here.",
					noun: "requests",
				}}
			>
				<ListRows>
					{allRequests.map((req) => (
						<ListRow key={req.id} onClick={() => setSelectedRequest(req)}>
							<div className="flex items-center justify-between gap-4 md:w-44 md:flex-col md:items-start">
								<span className="truncate font-mono text-[12px] uppercase">{req.requestId}</span>
								<StatusBadge status={req.status} />
							</div>

							<div className="min-w-0 flex-1 space-y-1.5">
								<p className="truncate font-heading text-[15px] font-medium">
									{req.productSize.product.name}{" "}
									<span className="font-mono text-[12px] text-muted-foreground">({req.productSize.size})</span>
								</p>
								<p className="label truncate">{req.user.name}</p>
							</div>

							<Meta label="Quantity" className="md:w-24 md:text-right">
								{req.quantity}
							</Meta>
						</ListRow>
					))}
				</ListRows>
			</ListBody>

			{/* Request details and status */}
			<ResponsiveModal
				open={!!selectedRequest}
				onOpenChange={(open) => !open && setSelectedRequest(undefined)}
				title={`Request ${selectedRequest?.requestId ?? ""}`}
				description="Bulk or custom order request"
				size="xl"
			>
				{selectedRequest && (
					<div className="space-y-8 pb-6">
						<div className="grid grid-cols-1 gap-px border border-border bg-border md:grid-cols-3">
							<SummaryBlock
								label="Product"
								value={selectedRequest.productSize.product.name}
								subValue={`Size ${selectedRequest.productSize.size}`}
							/>
							<SummaryBlock
								label="Customer"
								value={selectedRequest.user.name ?? "Customer"}
								subValue={selectedRequest.user.email ?? "No email"}
							/>
							<SummaryBlock
								label="Estimated total"
								value={formatNaira(toKobo(selectedRequest.productSize.extraAmount) * Number(selectedRequest.quantity))}
								subValue={`${selectedRequest.quantity} × ${formatNaira(toKobo(selectedRequest.productSize.extraAmount))}`}
							/>
						</div>

						<section className="space-y-4">
							<SectionHeading title="Contact" />
							<div className="flex flex-col gap-3 sm:flex-row">
								<Button
									variant="outline"
									className={cn(ACTION, "flex-1")}
									onClick={() =>
										copyToClipboard(
											selectedRequest.user.email ?? "",
											"Email",
										)
									}
								>
									<Mail className="size-3.5" strokeWidth={1.5} /> Copy email
								</Button>
								<Button variant="outline" asChild className={cn(ACTION, "flex-1")}>
									<a
										href={`mailto:${selectedRequest.user.email}?subject=Follow up on Request ${selectedRequest.requestId}`}
									>
										<ExternalLink className="size-3.5" strokeWidth={1.5} /> Write email
									</a>
								</Button>
							</div>
						</section>

						<section className="space-y-4">
							<SectionHeading title="Status" />
							<div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
								{(
									[
										"pending",
										"processing",
										"completed",
										"failed",
										"cancelled",
									] as BulkRequestStatusEnum[]
								).map((status) => {
									const current = selectedRequest.status === status
									return (
										<button
											key={status}
											type="button"
											aria-pressed={current}
											disabled={isUpdating || current}
											onClick={() => handleStatusUpdate(selectedRequest.id, status)}
											className={cn(
												"flex h-11 items-center justify-center border font-mono text-[11px] uppercase tracking-[0.08em] transition-colors disabled:cursor-default",
												current
													? "border-primary bg-primary text-primary-foreground"
													: "border-border hover:border-foreground disabled:opacity-50",
											)}
										>
											{isUpdating && !current ? <Loader2 className="size-3.5 animate-spin" aria-label="Saving" /> : status}
										</button>
									)
								})}
							</div>
						</section>
					</div>
				)}
			</ResponsiveModal>
		</div>
	)
}

const ACTION = "h-12 gap-2 rounded-none font-mono text-[11px] uppercase tracking-[0.08em]"

function SummaryBlock({
	label,
	value,
	subValue,
}: {
	label: string
	value: string
	subValue?: string
}) {
	return (
		<div className="min-w-0 space-y-2 bg-background p-5">
			<p className="label">{label}</p>
			<p className="truncate font-heading text-[15px] font-medium">{value}</p>
			{subValue && <p className="truncate font-mono text-[11px] text-muted-foreground">{subValue}</p>}
		</div>
	)
}
