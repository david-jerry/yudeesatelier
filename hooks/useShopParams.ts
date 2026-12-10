"use client"

import { useCallback, useMemo } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { parseShopParams } from "@/lib/shop-params"

/** Filter state lives in the URL so filtered views can be shared (DESIGN.md §5). */
export const useShopParams = () => {
	const router = useRouter()
	const pathname = usePathname()
	const searchParams = useSearchParams()
	const filters = useMemo(() => parseShopParams(searchParams), [searchParams])

	const setParams = useCallback(
		(updates: Record<string, string | number | undefined | null>) => {
			const next = new URLSearchParams(searchParams.toString())
			for (const [key, value] of Object.entries(updates)) {
				if (value === undefined || value === null || value === "") next.delete(key)
				else next.set(key, String(value))
			}
			next.delete("focus")
			const query = next.toString()
			router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
		},
		[pathname, router, searchParams],
	)

	const clear = useCallback(() => router.replace(pathname, { scroll: false }), [pathname, router])

	return { filters, setParams, clear, autoFocusSearch: searchParams.get("focus") === "search" }
}
