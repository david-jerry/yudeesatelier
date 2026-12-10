"use client"

import Link from "next/link"
import { ChevronsUpDown, LogOut, User as UserIcon } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar"
import { Skeleton } from "./ui/skeleton"
import type { User } from "@/db/models/user"

const initials = (name?: string | null) =>
	(name ?? "")
		.split(" ")
		.map((part) => part[0])
		.join("")
		.slice(0, 2)
		.toUpperCase() || "YA"

const ITEM_CLASS =
	"cursor-pointer rounded-none py-2.5 font-mono text-[11px] uppercase tracking-[0.08em] focus:bg-accent focus:text-accent-foreground"

export function NavUser({
	user,
	logoutTrigger,
	isAuthenticated,
}: {
	user: User | null
	logoutTrigger?: () => void
	isAuthenticated: boolean
}) {
	const { isMobile, setOpenMobile } = useSidebar()

	if (!isAuthenticated) {
		return <Skeleton className="h-12 w-full rounded-none bg-muted" />
	}

	const avatar = (
		<Avatar className="size-8 shrink-0 rounded-none border border-border">
			<AvatarImage src={user?.image || ""} alt="" className="rounded-none object-cover" />
			<AvatarFallback className="rounded-none bg-muted font-mono text-[10px]">
				{initials(user?.name)}
			</AvatarFallback>
		</Avatar>
	)

	return (
		<SidebarMenu>
			<SidebarMenuItem>
				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<SidebarMenuButton
							size="lg"
							className="h-12 gap-3 rounded-none px-3 data-[state=open]:bg-sidebar-accent"
						>
							{avatar}
							<div className="grid flex-1 text-left leading-tight">
								<span className="truncate font-heading text-[13px] font-medium">{user?.name}</span>
								<span className="truncate font-mono text-[10px] text-muted-foreground">{user?.email}</span>
							</div>
							<ChevronsUpDown className="ml-auto size-3.5 text-muted-foreground" strokeWidth={1.5} />
						</SidebarMenuButton>
					</DropdownMenuTrigger>
					<DropdownMenuContent
						className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-none border-border p-1 shadow-none"
						side={isMobile ? "top" : "right"}
						align="end"
						sideOffset={8}
					>
						<DropdownMenuLabel className="flex items-center gap-3 px-2 py-2.5 font-normal">
							{avatar}
							<div className="grid min-w-0 flex-1 leading-tight">
								<span className="truncate font-heading text-[13px] font-medium">{user?.name}</span>
								<span className="truncate font-mono text-[10px] text-muted-foreground">{user?.email}</span>
							</div>
						</DropdownMenuLabel>
						<DropdownMenuSeparator className="bg-border" />
						<DropdownMenuItem asChild className={ITEM_CLASS}>
							<Link href="/dashboard/profile" onClick={() => isMobile && setOpenMobile(false)}>
								<UserIcon className="size-3.5" strokeWidth={1.5} />
								Profile
							</Link>
						</DropdownMenuItem>
						<DropdownMenuSeparator className="bg-border" />
						<DropdownMenuItem
							onClick={logoutTrigger}
							className={`${ITEM_CLASS} text-destructive focus:bg-destructive/10 focus:text-destructive`}
						>
							<LogOut className="size-3.5" strokeWidth={1.5} />
							Sign out
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</SidebarMenuItem>
		</SidebarMenu>
	)
}
