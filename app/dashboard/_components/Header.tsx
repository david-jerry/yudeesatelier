"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { ModeToggle } from "@/components/common/Mode"

const SECTION_NAMES: Record<string, string> = {
	"": "Overview",
	products: "Products",
	history: "Orders",
	requests: "Bulk requests",
	reviews: "Reviews",
	users: "Users",
	wishlist: "Saved",
	profile: "Profile",
}

export default function DashboardHeader() {
	const section = usePathname().split("/")[2] ?? ""
	return (
		<header className="flex h-16 shrink-0 items-center gap-2 border-b border-border px-4">
			<SidebarTrigger className="-ml-1" />
			<Separator orientation="vertical" className="mr-2 data-vertical:h-4 data-vertical:self-auto" />
			<h1 className="label text-foreground">{SECTION_NAMES[section] ?? "Dashboard"}</h1>
			<Link href="/" className="label ml-auto text-foreground underline-offset-4 hover:underline">
				Back to shop
			</Link>
			<ModeToggle />
		</header>
	)
}
