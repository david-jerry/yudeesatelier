"use client"

import { getBulkRequests } from "@/actions/requests"
import { useAuth } from "@/hooks/useAuth"
import { useDashboardList } from "@/hooks/useDashboardList"
import { estimateRequestTotal } from "@/lib/bulk-request"
import { formatNaira } from "@/lib/money"
import { queryKeys } from "@/lib/query-keys"
import { ListHeader } from "@/components/dashboard/ListHeader"
import { ListBody } from "@/components/dashboard/ListBody"
import { ListSkeleton } from "@/components/dashboard/ListSkeleton"
import { ListRow, ListRows } from "@/components/dashboard/ListRow"
import { Meta } from "@/components/dashboard/Meta"
import { RestrictedAccess } from "@/components/dashboard/RestrictedAccess"
import { StatusBadge } from "@/components/dashboard/StatusBadge"

export function RequestsList() {
	const { isStaff } = useAuth()

	const list = useDashboardList({
		queryKey: queryKeys.dashboard.requests.list,
		fetchPage: getBulkRequests,
		enabled: !!isStaff,
	})
	const allRequests = list.items

	if (!isStaff) return <RestrictedAccess message="This page is for staff only." />

	return (
		<div className="space-y-10">
			<ListHeader eyebrow="Studio" title="Requests" />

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
						<ListRow key={req.id} href={`/dashboard/requests/${req.id}`}>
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

							<div className="grid grid-cols-2 gap-6 md:w-56">
								<Meta label="Quantity" className="md:text-right">
									{req.quantity}
								</Meta>
								<Meta label="Estimate" className="md:text-right">
									{formatNaira(estimateRequestTotal(req).total)}
								</Meta>
							</div>
						</ListRow>
					))}
				</ListRows>
			</ListBody>
		</div>
	)
}
