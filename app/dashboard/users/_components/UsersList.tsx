"use client"

import { getUsers } from "@/actions/auth"
import { useAuth } from "@/hooks/useAuth"
import { useDashboardList } from "@/hooks/useDashboardList"
import { queryKeys } from "@/lib/query-keys"
import { ListHeader } from "@/components/dashboard/ListHeader"
import { ListBody } from "@/components/dashboard/ListBody"
import { ListSkeleton } from "@/components/dashboard/ListSkeleton"
import { RestrictedAccess } from "@/components/dashboard/RestrictedAccess"
import { ListRow, ListRows } from "@/components/dashboard/ListRow"
import { Meta } from "@/components/dashboard/Meta"
import { RoleBadge } from "./RoleBadge"
import { UserAvatar } from "./UserAvatar"

export function UsersList() {
	const { isAdmin } = useAuth()

	const list = useDashboardList({
		queryKey: queryKeys.dashboard.users.list,
		fetchPage: getUsers,
	})
	const allUsers = list.items

	if (!isAdmin) return <RestrictedAccess />

	return (
		<div className="space-y-10">
			<ListHeader
				eyebrow="Studio"
				title="Users"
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
						<ListRow key={u.id} href={`/dashboard/users/${u.id}`}>
							<div className="flex min-w-0 flex-1 items-center gap-4">
								<UserAvatar name={u.name} image={u.image} />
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
		</div>
	)
}
