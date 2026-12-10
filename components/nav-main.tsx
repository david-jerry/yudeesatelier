"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	useSidebar,
} from "@/components/ui/sidebar"

export type NavLink = { title: string; url: string }
export type NavSection = { label: string; items: NavLink[] }

/** Overview matches exactly; every other link also matches its sub-pages. */
const isCurrent = (pathname: string, url: string) =>
	url === "/dashboard" ? pathname === url : pathname === url || pathname.startsWith(`${url}/`)

/** Grouped dashboard links. The current page gets a rose bar and a blush fill. */
export function NavMain({ sections }: { sections: NavSection[] }) {
	const pathname = usePathname()
	const { isMobile, setOpenMobile } = useSidebar()

	return (
		<>
			{sections.map((section) => (
				<SidebarGroup key={section.label} className="px-0 py-3">
					<SidebarGroupLabel className="label h-8 rounded-none px-5 text-[10px] text-muted-foreground">
						{section.label}
					</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu className="gap-0">
							{section.items.map((item) => {
								const active = isCurrent(pathname, item.url)
								return (
									<SidebarMenuItem key={item.url}>
										<SidebarMenuButton
											asChild
											isActive={active}
											className="relative h-10 rounded-none px-5 font-mono text-[11px] uppercase tracking-[0.08em] text-sidebar-foreground/75 before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-transparent hover:bg-sidebar-accent/60 hover:text-sidebar-foreground data-active:bg-sidebar-accent data-active:font-normal data-active:text-sidebar-accent-foreground data-active:before:bg-sidebar-primary"
										>
											<Link
												href={item.url}
												aria-current={active ? "page" : undefined}
												onClick={() => isMobile && setOpenMobile(false)}
											>
												{item.title}
											</Link>
										</SidebarMenuButton>
									</SidebarMenuItem>
								)
							})}
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>
			))}
		</>
	)
}
