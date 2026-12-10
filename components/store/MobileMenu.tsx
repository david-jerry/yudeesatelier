"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { ArrowUpRight, Menu, Search, X } from "lucide-react"
import { Wordmark } from "@/components/brand/Wordmark"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
import { BRAND } from "@/content/brand"
import { useAuth } from "@/hooks/useAuth"
import { useHydrated } from "@/hooks/useHydrated"
import { useShopFacets } from "@/hooks/useShop"
import { selectBagCount, useCartStore, useMusicStore } from "@/hooks/useZustand"
import { cn } from "@/lib/utils"

const PRIMARY = [
	{ href: "/shop", label: "Shop all" },
	{ href: "/shop?sort=new", label: "New in" },
	{ href: "/about", label: "The atelier" },
	{ href: "/events", label: "Events" },
] as const

/** Full-screen phone menu: search, categories, pages, account, bag and sound. */
export const MobileMenu = () => {
	const [open, setOpen] = useState(false)
	const [query, setQuery] = useState("")
	const router = useRouter()
	const pathname = usePathname()
	const searchParams = useSearchParams()
	const hydrated = useHydrated()
	const { isAuthenticated } = useAuth()
	const count = useCartStore(selectBagCount)
	const openBag = useCartStore((s) => s.setOpen)
	const { enabled: soundOn, setEnabled: setSound } = useMusicStore()

	const current = `${pathname}${searchParams.size ? `?${searchParams.toString()}` : ""}`
	const isCurrent = (href: string) => current === href

	const close = () => setOpen(false)
	const search = (event: FormEvent) => {
		event.preventDefault()
		const q = query.trim()
		router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop?focus=search")
		setQuery("")
		close()
	}

	return (
		<Sheet open={open} onOpenChange={setOpen}>
			<SheetTrigger asChild>
				<button type="button" aria-label="Open menu" className="-ml-2 grid size-10 place-items-center md:hidden">
					<Menu className="size-5" strokeWidth={1.5} />
				</button>
			</SheetTrigger>
			<SheetContent
				side="left"
				showCloseButton={false}
				className="surface-ink flex h-dvh flex-col gap-0 overflow-y-auto border-0 p-0 shadow-none data-[side=left]:w-full data-[side=left]:sm:max-w-md"
			>
				<SheetTitle className="sr-only">Menu</SheetTitle>
				<SheetDescription className="sr-only">Site navigation</SheetDescription>

				<div className="page-x sticky top-0 z-10 flex h-16 shrink-0 items-center justify-between bg-ink">
					<Wordmark className="h-4 w-auto" />
					<SheetClose className="-mr-2 grid size-10 place-items-center" aria-label="Close menu">
						<X className="size-5" strokeWidth={1.5} />
					</SheetClose>
				</div>

				<div className="page-x flex flex-1 flex-col gap-10 pt-4 pb-[max(2rem,env(safe-area-inset-bottom))]">
					<form onSubmit={search} role="search" className="flex h-12 items-center gap-3 border-b border-paper/40">
						<Search className="size-4 shrink-0" strokeWidth={1.5} aria-hidden />
						<input
							type="search"
							value={query}
							onChange={(event) => setQuery(event.target.value)}
							placeholder="Search the collection"
							aria-label="Search the collection"
							enterKeyHint="search"
							className="h-full w-full bg-transparent text-base outline-none placeholder:text-paper/50"
						/>
					</form>

					<nav aria-label="Mobile">
						<ul>
							{PRIMARY.map((link) => (
								<li key={link.href}>
									<Link
										href={link.href}
										onClick={close}
										aria-current={isCurrent(link.href) ? "page" : undefined}
										className={cn(
											"display flex items-center justify-between py-1 text-[clamp(44px,13vw,64px)] transition-opacity",
											isCurrent(link.href) ? "text-primary" : "opacity-80 hover:opacity-100",
										)}
									>
										{link.label}
										{isCurrent(link.href) ? <span aria-hidden className="size-2 bg-primary" /> : null}
									</Link>
								</li>
							))}
						</ul>
					</nav>

					<MenuCategories isCurrent={isCurrent} onNavigate={close} />

					<section aria-label="Account" className="mt-auto space-y-1">
						<button
							type="button"
							onClick={() => {
								close()
								openBag(true)
							}}
							className="flex w-full items-center justify-between border-b border-paper/15 py-3 text-sm"
						>
							Bag
							<span className="font-mono text-[11px]">{hydrated ? count : 0}</span>
						</button>
						{[
							{ href: isAuthenticated ? "/dashboard" : "/auth/login", label: isAuthenticated ? "Your account" : "Sign in" },
							{ href: "/dashboard/wishlist", label: "Saved pieces" },
							{ href: "/dashboard/history", label: "Your orders" },
						].map((link) => (
							<Link
								key={link.href}
								href={link.href}
								onClick={close}
								className="flex items-center justify-between border-b border-paper/15 py-3 text-sm"
							>
								{link.label}
							</Link>
						))}
						<div className="flex items-center justify-between border-b border-paper/15 py-3 text-sm">
							<label htmlFor="menu-sound">Background music</label>
							<Switch
								id="menu-sound"
								data-sound-control=""
								checked={hydrated && soundOn}
								onCheckedChange={setSound}
							/>
						</div>
						<a
							href={BRAND.social.instagram}
							target="_blank"
							rel="noreferrer"
							className="flex items-center justify-between py-3 text-sm"
						>
							Instagram
							<ArrowUpRight className="size-4" strokeWidth={1.5} aria-hidden />
						</a>
					</section>
				</div>
			</SheetContent>
		</Sheet>
	)
}

/**
 * Lives inside the sheet, so it mounts (and asks for categories) only while the menu is
 * open. Calling useShopFacets in the header itself would register the query before a
 * page's prefetched data hydrates and leave server-rendered filters empty.
 */
const MenuCategories = ({ isCurrent, onNavigate }: { isCurrent: (href: string) => boolean; onNavigate: () => void }) => {
	const { data: facets } = useShopFacets()
	if (!facets || facets.tags.length === 0) return null
	return (
		<section aria-labelledby="menu-categories">
			<p id="menu-categories" className="label mb-3 text-paper/60">
				Categories
			</p>
			<ul className="grid grid-cols-2 gap-x-4">
				{facets.tags.map((tag) => {
					const href = `/shop?tag=${encodeURIComponent(tag.slug)}`
					return (
						<li key={tag.slug}>
							<Link
								href={href}
								onClick={onNavigate}
								aria-current={isCurrent(href) ? "page" : undefined}
								className="flex items-baseline justify-between border-b border-paper/15 py-3 text-sm"
							>
								{tag.name}
								<span className="font-mono text-[11px] text-paper/50">{tag.count}</span>
							</Link>
						</li>
					)
				})}
			</ul>
		</section>
	)
}
