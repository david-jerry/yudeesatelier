"use client"

import * as React from "react"
import { useQueryClient } from "@tanstack/react-query"
import {
	Loader2,
	ExternalLink,
	Clock,
	CheckCircle2,
	AlertCircle,
	Mail,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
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

export function RequestRegistry() {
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
		toast.success(`${label} copied to clipboard`)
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

	const getStatusIcon = (status: string) => {
		switch (status) {
			case "completed":
				return <CheckCircle2 className="h-3 w-3" />
			case "failed":
			case "cancelled":
				return <AlertCircle className="h-3 w-3" />
			case "processing":
				return <Loader2 className="h-3 w-3 animate-spin" />
			default:
				return <Clock className="h-3 w-3" />
		}
	}

	return (
		<div className="container mx-auto px-6 py-10 space-y-10">
			<ListHeader
				title="Bulk requests"
				description="Custom and bulk orders"
			/>

			<ListBody
				list={list}
				skeleton={<ListSkeleton />}
				empty={{
					title: "No requests yet",
					description: "Bulk and custom order requests will appear here.",
					noun: "requests",
				}}
			>
					<div className="grid grid-cols-1 border-t border-border/40">
						{allRequests.map((req) => (
							<div
								key={req.id}
								onClick={() => setSelectedRequest(req)}
								className="group flex flex-col md:flex-row items-center gap-8 py-10 px-6 hover:bg-muted/5 transition-all border-b border-border/40 cursor-pointer"
							>
								<div className="flex flex-col items-center md:items-start min-w-35">
									<span className="text-[10px] font-mono tracking-tighter opacity-40 mb-1">
										ID: {req.requestId}
									</span>
									<Badge
										variant="outline"
										className="rounded-none text-[9px] px-3 py-1 gap-2 uppercase tracking-widest font-mono"
									>
										{getStatusIcon(req.status)}
										{req.status}
									</Badge>
								</div>

								<div className="flex-1 space-y-2 text-center md:text-left">
									<div className="flex items-center justify-center md:justify-start gap-3">
										<Avatar className="h-5 w-5 grayscale group-hover:grayscale-0 transition-all">
											<AvatarImage
												src={req.user.image || ""}
											/>
											<AvatarFallback className="text-[8px] font-mono">
												UA
											</AvatarFallback>
										</Avatar>
										<span className="text-[11px] font-mono tracking-widest uppercase">
											{req.user.name}
										</span>
									</div>
									<p className="text-xl font-serif italic text-muted-foreground group-hover:text-foreground transition-colors">
										{req.productSize.product.name} —{" "}
										<span className="text-sm">
											({req.productSize.size})
										</span>
									</p>
								</div>

								<div className="hidden lg:flex flex-col items-end min-w-30">
									<span className="text-[9px] uppercase tracking-widest text-muted-foreground/60">
										Volume
									</span>
									<span className="text-lg font-serif italic">
										{req.quantity} Units
									</span>
								</div>
							</div>
						))}
					</div>
			</ListBody>

			{/* MODAL: Request Details & Action Center */}
			<ResponsiveModal
				open={!!selectedRequest}
				onOpenChange={(open) => !open && setSelectedRequest(undefined)}
				title="Request Manifest"
				description={`Order Details for ${selectedRequest?.requestId}`}
				size="xl"
			>
				{selectedRequest && (
					<div className="space-y-8 py-4">
						{/* Summary Header */}
						<div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-border/40 border border-border/40">
							<SummaryBlock
								label="Product"
								value={selectedRequest.productSize.product.name}
								subValue={`Size: ${selectedRequest.productSize.size}`}
							/>
							<SummaryBlock
								label="Client"
								value={selectedRequest.user.name ?? "Anonymous"}
								subValue={
									selectedRequest.user.email ?? "No Email"
								}
							/>
							<SummaryBlock
								label="Est. Total"
								value={`${(Number(selectedRequest.productSize.extraAmount) * Number(selectedRequest.quantity)).toLocaleString()} NGN`}
								subValue={`${selectedRequest.quantity} units @ ${Number(selectedRequest.productSize.extraAmount).toLocaleString()}`}
							/>
						</div>

						{/* Interaction Actions */}
						<div className="space-y-4">
							<h3 className="text-[10px] uppercase tracking-[0.3em] font-mono text-muted-foreground/60 border-b border-border/40 pb-2">
								Communications
							</h3>
							<div className="flex gap-3">
								<Button
									variant="outline"
									className="flex-1 rounded-none h-12 gap-2 font-mono text-[10px] uppercase tracking-widest"
									onClick={() =>
										copyToClipboard(
											selectedRequest.user.email ?? "",
											"User Email",
										)
									}
								>
									<Mail className="h-3 w-3" /> Copy Email
								</Button>
								<Button
									variant="outline"
									asChild
									className="flex-1 rounded-none h-12 gap-2 font-mono text-[10px] uppercase tracking-widest"
								>
									<a
										href={`mailto:${selectedRequest.user.email}?subject=Follow up on Request ${selectedRequest.requestId}`}
									>
										<ExternalLink className="h-3 w-3" />{" "}
										Direct Draft
									</a>
								</Button>
							</div>
						</div>

						{/* Status Management */}
						<div className="space-y-4">
							<h3 className="text-[10px] uppercase tracking-[0.3em] font-mono text-muted-foreground/60 border-b border-border/40 pb-2">
								Status Management
							</h3>
							<div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
								{(
									[
										"pending",
										"processing",
										"completed",
										"failed",
										"cancelled",
									] as BulkRequestStatusEnum[]
								).map((status) => (
									<Button
										key={status}
										variant={
											selectedRequest.status === status
												? "default"
												: "outline"
										}
										disabled={isUpdating}
										className={cn(
											"rounded-none h-10 text-[9px] uppercase tracking-tighter",
											selectedRequest.status === status &&
												"pointer-events-none opacity-50",
										)}
										onClick={() =>
											handleStatusUpdate(
												selectedRequest.id,
												status,
											)
										}
									>
										{status}
									</Button>
								))}
							</div>
						</div>
					</div>
				)}
			</ResponsiveModal>
		</div>
	)
}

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
		<div className="bg-background p-6 space-y-1">
			<p className="text-[9px] uppercase tracking-widest text-muted-foreground/60">
				{label}
			</p>
			<p className="text-sm font-serif italic truncate">{value}</p>
			{subValue && (
				<p className="text-[9px] font-mono opacity-40 truncate">
					{subValue}
				</p>
			)}
		</div>
	)
}
