"use client"

import * as React from "react"
import { useRouter, useSearchParams, usePathname } from "next/navigation"
import { Search, X } from "lucide-react"
import { Label } from "@/components/ui/label"
import { SidebarInput } from "@/components/ui/sidebar"
import { useAuth } from "@/hooks/useAuth"

/** Sidebar search: admins search products, everyone else their saved pieces. Ctrl/Cmd+K focuses it. */
export function SearchForm(props: React.ComponentProps<"form">) {
	const router = useRouter()
	const pathname = usePathname()
	const searchParams = useSearchParams()
	const { isAdmin } = useAuth()
	const [query, setQuery] = React.useState(searchParams.get("q") || "")
	const inputRef = React.useRef<HTMLInputElement>(null)

	React.useEffect(() => {
		const down = (e: KeyboardEvent) => {
			if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
				e.preventDefault()
				inputRef.current?.focus()
			}
		}
		document.addEventListener("keydown", down)
		return () => document.removeEventListener("keydown", down)
	}, [])

	React.useEffect(() => {
		if (!query && !searchParams.get("q")) return
		const timeout = setTimeout(() => {
			const params = new URLSearchParams(searchParams.toString())
			if (query) params.set("q", query)
			else params.delete("q")

			const targetPath = isAdmin ? "/dashboard/products" : "/dashboard/wishlist"
			if (query || pathname === targetPath) {
				router.push(`${targetPath}?${params.toString()}`)
			}
		}, 400)
		return () => clearTimeout(timeout)
	}, [query, isAdmin, router, pathname, searchParams])

	const placeholder = isAdmin ? "Search products" : "Search saved"

	return (
		<form {...props} onSubmit={(e) => e.preventDefault()} className="px-5 py-3">
			<Label htmlFor="dashboard-search" className="sr-only">
				{placeholder}
			</Label>
			<div className="flex items-center gap-2 border-b border-input transition-colors focus-within:border-primary">
				<Search aria-hidden className="size-3.5 shrink-0 text-muted-foreground" strokeWidth={1.5} />
				<SidebarInput
					ref={inputRef}
					id="dashboard-search"
					value={query}
					onChange={(e) => setQuery(e.target.value)}
					placeholder={placeholder}
					className="h-9 rounded-none border-none bg-transparent! p-0 font-mono text-[12px] shadow-none placeholder:text-[11px] placeholder:uppercase placeholder:tracking-[0.08em] placeholder:text-muted-foreground focus-visible:ring-0"
				/>
				{query ? (
					<button
						type="button"
						onClick={() => setQuery("")}
						aria-label="Clear search"
						className="grid size-6 place-items-center text-muted-foreground transition-colors hover:text-foreground"
					>
						<X className="size-3.5" strokeWidth={1.5} />
					</button>
				) : (
					<kbd aria-hidden className="font-mono text-[10px] tracking-[0.08em] text-muted-foreground">
						⌘K
					</kbd>
				)}
			</div>
		</form>
	)
}
