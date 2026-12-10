import type { AdminUserRow } from "@/actions/auth"
import { StatusBadge } from "@/components/dashboard/StatusBadge"

/** Banned, staff or customer, for one user. */
export function RoleBadge({ user }: { user: Pick<AdminUserRow, "isBanned" | "isStaff"> }) {
	if (user.isBanned) return <StatusBadge status="banned" label="Banned" />
	if (user.isStaff) return <StatusBadge status="staff" label="Staff" />
	return <StatusBadge status="customer" label="Customer" />
}
