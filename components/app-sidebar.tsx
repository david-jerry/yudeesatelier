"use client"

import * as React from "react"
import { SearchForm } from "@/components/search-form"
import { Lockup } from "@/components/brand/Lockup"
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarRail,
} from "@/components/ui/sidebar"
import { useAuth } from "@/hooks/useAuth"
import { ACCOUNT_LINKS, STUDIO_LINKS, canOpen } from "@/components/dashboard/links"
import { NavMain, type NavSection } from "./nav-main"
import { NavUser } from "./nav-user"

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
	const { isAdmin, isStaff, user, isAuthenticated, logout } = useAuth()

	const studio = STUDIO_LINKS.filter((link) => canOpen(link, { isAdmin, isStaff }))
	const sections: NavSection[] = [
		{ label: "Your account", items: ACCOUNT_LINKS },
		...(studio.length ? [{ label: "Studio", items: studio }] : []),
	]

	return (
		<Sidebar {...props} className="border-r border-sidebar-border">
			<SidebarHeader className="gap-0 border-b border-sidebar-border p-0">
				<div className="flex h-16 items-center px-5">
					<Lockup className="text-[14px]" />
				</div>
				<React.Suspense>
					<SearchForm />
				</React.Suspense>
			</SidebarHeader>

			<SidebarContent className="gap-0 py-2">
				<NavMain sections={sections} />
			</SidebarContent>

			<SidebarFooter className="border-t border-sidebar-border p-2">
				<NavUser user={user} isAuthenticated={isAuthenticated} logoutTrigger={logout} />
			</SidebarFooter>
			<SidebarRail />
		</Sidebar>
	)
}
