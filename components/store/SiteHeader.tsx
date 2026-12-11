"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, Search, ShoppingBag, User } from "lucide-react"
import { MobileMenu } from "@/components/store/MobileMenu"
import { SoundToggle } from "@/components/store/SoundToggle"
import { Lockup } from "@/components/brand/Lockup"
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

/** Pages that open on a full-height ink hero; the header sits transparent over it. */
const OVERLAY_PATHS = new Set(["/", "/about"])

/** Transparent over a dark hero, solid paper after scrolling (DESIGN.md §5). */
export const SiteHeader = () => {
	const pathname = usePathname()
	const overlay = OVERLAY_PATHS.has(pathname)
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
					{/* MobileMenu reads the URL; the fallback is the same button, inert until it loads. */}
					<Suspense
						fallback={
							<span className="-ml-2 grid size-10 place-items-center md:hidden" aria-hidden>
								<Menu className="size-5" strokeWidth={1.5} />
							</span>
						}
					>
						<MobileMenu />
					</Suspense>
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

				{/* Phones: the wordmark alone keeps the bar uncluttered; the mark joins from sm up. */}
				<Lockup className="text-[15px] md:text-[17px] [&>svg:first-child]:hidden sm:[&>svg:first-child]:block" />

				<div className="flex items-center justify-end gap-1 md:gap-3">
					<SoundToggle />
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
						className="relative grid h-9 min-w-9 place-items-center px-1 font-mono text-[11px] uppercase tracking-[0.08em]"
						aria-label={`Open bag, ${hydrated ? count : 0} items`}
					>
						<span className="hidden whitespace-nowrap sm:inline">Bag ({hydrated ? count : 0})</span>
						<span className="sm:hidden" aria-hidden>
							<ShoppingBag className="size-[18px]" strokeWidth={1.5} />
							{hydrated && count > 0 ? (
								<span className="absolute top-0.5 right-0 grid size-4 place-items-center bg-primary text-[9px] text-primary-foreground">
									{count}
								</span>
							) : null}
						</span>
					</button>
				</div>
			</div>
		</header>
	)
}
