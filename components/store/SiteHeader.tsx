"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, Search, User } from "lucide-react"
import { Lockup } from "@/components/brand/Lockup"
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useAuth } from "@/hooks/useAuth"
import { useHydrated } from "@/hooks/useHydrated"
import { selectBagCount, useCartStore } from "@/hooks/useZustand"
import { cn } from "@/lib/utils"

export const NAV_LINKS = [
	{ href: "/shop", label: "Shop" },
	{ href: "/shop?sort=new", label: "New in" },
	{ href: "/about", label: "Atelier" },
] as const

const SOLID_AFTER_PX = 80

/** Transparent over the home hero, solid paper after scrolling (DESIGN.md §5). */
export const SiteHeader = () => {
	const pathname = usePathname()
	const overlay = pathname === "/"
	const [scrolled, setScrolled] = useState(false)
	const hydrated = useHydrated()
	const count = useCartStore(selectBagCount)
	const openBag = useCartStore((s) => s.setOpen)
	const { isAuthenticated } = useAuth()

	useEffect(() => {
		const onScroll = () => setScrolled(window.scrollY > SOLID_AFTER_PX)
		onScroll()
		window.addEventListener("scroll", onScroll, { passive: true })
		return () => window.removeEventListener("scroll", onScroll)
	}, [])

	const transparent = overlay && !scrolled

	return (
		<header
			className={cn(
				"fixed inset-x-0 top-0 z-40 transition-colors duration-500",
				transparent ? "surface-ink bg-transparent!" : "border-b border-border bg-background/92 backdrop-blur",
			)}
		>
			<a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 label">
				Skip to content
			</a>
			<div className="page-x grid h-16 grid-cols-[1fr_auto_1fr] items-center">
				<nav aria-label="Main" className="flex items-center gap-7">
					<MobileMenu />
					<ul className="hidden items-center gap-7 md:flex">
						{NAV_LINKS.map((link) => (
							<li key={link.label}>
								<Link
									href={link.href}
									className="font-mono text-[11px] uppercase tracking-[0.08em] underline-offset-4 hover:underline"
								>
									{link.label}
								</Link>
							</li>
						))}
					</ul>
				</nav>

				<Lockup className="text-[15px] md:text-[17px]" />

				<div className="flex items-center justify-end gap-1 md:gap-3">
					<Link href="/shop?focus=search" aria-label="Search" className="grid size-9 place-items-center">
						<Search className="size-4" strokeWidth={1.5} />
					</Link>
					<Link
						href={isAuthenticated ? "/dashboard" : "/auth/login"}
						aria-label={isAuthenticated ? "Your account" : "Sign in"}
						className="hidden size-9 place-items-center sm:grid"
					>
						<User className="size-4" strokeWidth={1.5} />
					</Link>
					<button
						type="button"
						onClick={() => openBag(true)}
						className="h-9 px-1 font-mono text-[11px] uppercase tracking-[0.08em]"
						aria-label={`Open bag, ${hydrated ? count : 0} items`}
					>
						Bag ({hydrated ? count : 0})
					</button>
				</div>
			</div>
		</header>
	)
}

const MobileMenu = () => {
	const [open, setOpen] = useState(false)
	const { isAuthenticated } = useAuth()
	return (
		<Sheet open={open} onOpenChange={setOpen}>
			<SheetTrigger asChild>
				<button type="button" aria-label="Open menu" className="-ml-2 grid size-9 place-items-center md:hidden">
					<Menu className="size-5" strokeWidth={1.5} />
				</button>
			</SheetTrigger>
			<SheetContent side="left" className="surface-ink w-full gap-0 border-0 p-0 sm:max-w-sm">
				<SheetTitle className="sr-only">Menu</SheetTitle>
				<SheetDescription className="sr-only">Site navigation</SheetDescription>
				<nav aria-label="Mobile" className="flex flex-1 flex-col justify-between p-6 pt-20">
					<ul className="space-y-2">
						{NAV_LINKS.map((link) => (
							<li key={link.label}>
								<Link href={link.href} onClick={() => setOpen(false)} className="display block text-6xl">
									{link.label}
								</Link>
							</li>
						))}
					</ul>
					<Link
						href={isAuthenticated ? "/dashboard" : "/auth/login"}
						onClick={() => setOpen(false)}
						className="label text-foreground"
					>
						{isAuthenticated ? "Your account" : "Sign in"}
					</Link>
				</nav>
			</SheetContent>
		</Sheet>
	)
}
