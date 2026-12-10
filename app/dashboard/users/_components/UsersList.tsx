"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { getUsers, type AdminUserRow } from "@/actions/auth"
import { ResponsiveModal } from "@/components/common/ResponsiveModal"
import { useAuth } from "@/hooks/useAuth"
import { useDashboardList } from "@/hooks/useDashboardList"
import { queryKeys } from "@/lib/query-keys"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ListHeader } from "@/components/dashboard/ListHeader"
import { ListBody } from "@/components/dashboard/ListBody"
import { ListSkeleton } from "@/components/dashboard/ListSkeleton"
import { RestrictedAccess } from "@/components/dashboard/RestrictedAccess"
import { ListRow, ListRows } from "@/components/dashboard/ListRow"
import { Meta } from "@/components/dashboard/Meta"
import { SectionHeading } from "@/components/dashboard/SectionHeading"
import { StatusBadge } from "@/components/dashboard/StatusBadge"
import { cn } from "@/lib/utils"

export function UsersList() {
	const [selectedUser, setSelectedUser] = React.useState<
		AdminUserRow | undefined
	>(undefined)
	const { isAdmin, revokeSession, toggleStaffStatus, toggleBanStatus } =
		useAuth()

	const list = useDashboardList({
		queryKey: queryKeys.dashboard.users.list,
		fetchPage: getUsers,
	})
	const allUsers = list.items

	// Helper for Avatar Fallback text
	const getInitials = (name: string) => {
		return name
			.split(" ")
			.map((n) => n[0])
			.join("")
			.toUpperCase()
			.substring(0, 2)
	}

	if (!isAdmin) return <RestrictedAccess />

	return (
		<div className="space-y-10">
			<ListHeader
				eyebrow="Studio"
				title="Users"
				description="Accounts, roles and access"
				search={{
					value: list.search,
					onChange: list.setSearch,
					placeholder: "Search by name",
				}}
			/>

			<ListBody
				list={list}
				skeleton={<ListSkeleton media="avatar" />}
				empty={{
					title: "No users yet",
					description: "New sign-ups will appear here.",
					noun: "users",
				}}
			>
				<ListRows>
					{allUsers.map((u) => (
						<ListRow key={u.id} onClick={() => setSelectedUser(u)}>
							<div className="flex min-w-0 flex-1 items-center gap-4">
								<Avatar className="size-10 shrink-0 rounded-none border border-border">
									<AvatarImage
										src={
											u.image ||
											`https://ui-avatars.com/api/?name=${encodeURIComponent(u.name || "User")}&background=random&size=128`
										}
										alt=""
										className="rounded-none object-cover"
									/>
									<AvatarFallback className="rounded-none bg-muted font-mono text-[11px]">
										{getInitials(u.name || "User")}
									</AvatarFallback>
								</Avatar>
								<div className="min-w-0 space-y-1.5">
									<p className="truncate font-heading text-[15px] font-medium">{u.name}</p>
									<p className="truncate font-mono text-[11px] text-muted-foreground">{u.email}</p>
								</div>
							</div>

							<div className="grid grid-cols-3 gap-6 md:w-72">
								<Meta label="Orders">{u.orders?.length || 0}</Meta>
								<Meta label="Saved">{u.wishlists?.length || 0}</Meta>
								<Meta label="Sessions">{u.sessions?.length || 0}</Meta>
							</div>

							<RoleBadge user={u} />
						</ListRow>
					))}
				</ListRows>
			</ListBody>

			{/* Responsive Modal for Details */}
			<ResponsiveModal
				open={!!selectedUser}
				onOpenChange={(open) => !open && setSelectedUser(undefined)}
				title={selectedUser?.name || "User"}
				description={selectedUser?.email ?? undefined}
				size="xl"
			>
				{selectedUser && (
					<div className="space-y-8 pb-6">
						<div className="grid grid-cols-3 gap-px border border-border bg-border">
							<Meta label="Role" className="bg-background p-4">
								<RoleBadge user={selectedUser} />
							</Meta>
							<Meta label="Email verified" className="bg-background p-4">
								{selectedUser.emailVerified ? "Yes" : "No"}
							</Meta>
							<Meta label="Joined" className="bg-background p-4">
								{new Date(selectedUser.createdAt).toLocaleDateString()}
							</Meta>
						</div>

						<section className="space-y-3">
							<SectionHeading
								title="Signed-in devices"
								action={<span className="label">{selectedUser.sessions?.length || 0} active</span>}
							/>
							<ul className="max-h-60 overflow-y-auto">
								{selectedUser.sessions?.map((session) => (
									<li key={session.id} className="flex items-center justify-between gap-4 border-b border-border py-3">
										<div className="min-w-0 space-y-1">
											<p className="truncate text-[13px]">{session.userAgent || "Unknown device"}</p>
											<p className="label">
												IP {session.ipAddress || "hidden"} · Expires{" "}
												{new Date(session.expiresAt).toLocaleDateString()}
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
							<Button
								className={cn(ACTION, "flex-1")}
								variant="outline"
								onClick={() =>
									toggleStaffStatus(
										selectedUser.id,
										Boolean(selectedUser.isStaff),
									)
								}
							>
								{selectedUser.isStaff ? "Remove staff access" : "Make staff"}
							</Button>
							<Button
								className={cn(ACTION, "flex-1 border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive")}
								variant="outline"
								onClick={() =>
									toggleBanStatus(
										selectedUser.id,
										Boolean(selectedUser.isBanned),
									)
								}
							>
								{selectedUser.isBanned ? "Unban user" : "Ban user"}
							</Button>
						</div>
					</div>
				)}
			</ResponsiveModal>
		</div>
	)
}

const ACTION = "h-12 rounded-none font-mono text-[11px] uppercase tracking-[0.08em]"

function RoleBadge({ user }: { user: AdminUserRow }) {
	if (user.isBanned) return <StatusBadge status="banned" label="Banned" />
	if (user.isStaff) return <StatusBadge status="staff" label="Staff" />
	return <StatusBadge status="customer" label="Customer" />
}
