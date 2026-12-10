"use client"

import { useQuery } from "@tanstack/react-query"
import { getUser } from "@/actions/auth"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/useAuth"
import { unwrap } from "@/lib/unwrap"
import { queryKeys } from "@/lib/query-keys"
import { cn } from "@/lib/utils"
import { DetailHeader } from "@/components/dashboard/DetailHeader"
import { EmptyState } from "@/components/dashboard/EmptyState"
import { ListSkeleton } from "@/components/dashboard/ListSkeleton"
import { Meta } from "@/components/dashboard/Meta"
import { RestrictedAccess } from "@/components/dashboard/RestrictedAccess"
import { SectionHeading } from "@/components/dashboard/SectionHeading"
import { RoleBadge } from "./RoleBadge"

const ACTION = "h-12 rounded-none font-mono text-[11px] uppercase tracking-[0.08em]"
const BACK = { href: "/dashboard/users", label: "Users" }

/** Admin: one user's account, devices, and role / ban controls. Always read fresh. */
export function UserDetail({ id }: { id: string }) {
	const { isAdmin, revokeSession, toggleStaffStatus, toggleBanStatus } = useAuth()
	// The toggles invalidate `dashboard.users.all`, the prefix of this detail key.
	const { data: user, isPending, error } = useQuery({
		queryKey: queryKeys.dashboard.users.detail(id),
		queryFn: async () => unwrap(await getUser(id)),
		enabled: isAdmin,
		staleTime: 0,
	})

	if (!isAdmin) return <RestrictedAccess />
	if (isPending) return <ListSkeleton rows={4} />
	if (error || !user) {
		return (
			<EmptyState
				title="User not found"
				description={error?.message ?? "The account may have been deleted."}
				action={{ label: "Back to users", href: BACK.href }}
			/>
		)
	}

	const sessions = user.sessions ?? []

	return (
		<div className="mx-auto max-w-3xl space-y-10">
			<DetailHeader backHref={BACK.href} backLabel={BACK.label} eyebrow={user.email} title={user.name || "User"} />

			<div className="grid grid-cols-3 gap-px border border-border bg-border">
				<Meta label="Role" className="bg-background p-4">
					<RoleBadge user={user} />
				</Meta>
				<Meta label="Email verified" className="bg-background p-4">
					{user.emailVerified ? "Yes" : "No"}
				</Meta>
				<Meta label="Joined" className="bg-background p-4">
					{new Date(user.createdAt).toLocaleDateString()}
				</Meta>
			</div>

			<section className="space-y-3">
				<SectionHeading title="Signed-in devices" action={<span className="label">{sessions.length} active</span>} />
				<ul>
					{sessions.map((session) => (
						<li key={session.id} className="flex items-center justify-between gap-4 border-b border-border py-3">
							<div className="min-w-0 space-y-1">
								<p className="truncate text-[13px]">{session.userAgent || "Unknown device"}</p>
								<p className="label">
									IP {session.ipAddress || "hidden"} · Expires {new Date(session.expiresAt).toLocaleDateString()}
								</p>
							</div>
							<Button
								size="sm"
								variant="ghost"
								onClick={() => revokeSession(session.token)}
								className="h-9 shrink-0 rounded-none font-mono text-[10px] uppercase tracking-[0.08em] text-destructive hover:bg-destructive/10 hover:text-destructive"
							>
								Sign out
							</Button>
						</li>
					))}
				</ul>
			</section>

			<div className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row">
				{/* Pass the CURRENT status: the useAuth toggles negate it themselves. */}
				<Button
					className={cn(ACTION, "flex-1")}
					variant="outline"
					onClick={() => toggleStaffStatus(user.id, Boolean(user.isStaff))}
				>
					{user.isStaff ? "Remove staff access" : "Make staff"}
				</Button>
				<Button
					className={cn(ACTION, "flex-1 border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive")}
					variant="outline"
					onClick={() => toggleBanStatus(user.id, Boolean(user.isBanned))}
				>
					{user.isBanned ? "Unban user" : "Ban user"}
				</Button>
			</div>
		</div>
	)
}
