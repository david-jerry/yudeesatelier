"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Mark } from "@/components/brand/Mark"
import { ModeToggle } from "@/components/common/Mode"

const SECTION_NAMES: Record<string, string> = {
	"": "Overview",
	products: "Products",
	history: "Orders",
	requests: "Requests",
	reviews: "Reviews",
	users: "Users",
	wishlist: "Saved",
	profile: "Profile",
}

/** 64px dashboard bar, styled like the store header: menu toggle, page name, back to shop. */
export default function DashboardHeader() {
	const section = usePathname().split("/")[2] ?? ""
	const title = SECTION_NAMES[section] ?? "Dashboard"

	return (
		<header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-background/92 px-3 backdrop-blur md:px-6">
			<SidebarTrigger
				aria-label="Toggle menu"
				className="size-10 rounded-none hover:bg-accent md:size-9 [&_svg]:size-4.5"
			/>
			<span aria-hidden className="h-4 w-px bg-border" />
			<Link href="/dashboard" aria-label="Dashboard overview" className="md:hidden">
				<Mark className="size-6" />
			</Link>
			<nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em]">
				<Link href="/dashboard" className="hidden text-muted-foreground underline-offset-4 hover:underline md:inline">
					Dashboard
				</Link>
				<span aria-hidden className="hidden text-muted-foreground md:inline">
					/
				</span>
				<span aria-current="page" className="truncate text-foreground">
					{title}
				</span>
			</nav>
			<Link
				href="/"
				className="ml-auto inline-flex h-10 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] underline-offset-4 hover:underline"
			>
				<ArrowLeft aria-hidden className="size-3.5" strokeWidth={1.5} />
				<span className="hidden sm:inline">Back to shop</span>
				<span className="sm:hidden">Shop</span>
			</Link>
			<ModeToggle />
		</header>
	)
}
