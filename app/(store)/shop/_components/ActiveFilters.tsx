"use client"

import { X } from "lucide-react"
import type { ShopFacetsDTO } from "@/types/store"
import type { ShopFilterState } from "@/lib/shop-params"
import { formatNaira } from "@/lib/money"

type Chip = { key: string; label: string; clear: Record<string, undefined> }

const chipsFor = (filters: ShopFilterState, facets?: ShopFacetsDTO): Chip[] => {
	const chips: Chip[] = []
	if (filters.search) chips.push({ key: "q", label: `“${filters.search}”`, clear: { q: undefined } })
	if (filters.tag) {
		const name = facets?.tags.find((tag) => tag.slug === filters.tag)?.name ?? filters.tag
		chips.push({ key: "tag", label: name, clear: { tag: undefined } })
	}
	if (filters.size) chips.push({ key: "size", label: `Size ${filters.size}`, clear: { size: undefined } })
	if (filters.minPrice || filters.maxPrice) {
		const label =
			filters.minPrice && filters.maxPrice
				? `${formatNaira(filters.minPrice)} – ${formatNaira(filters.maxPrice)}`
				: filters.minPrice
					? `From ${formatNaira(filters.minPrice)}`
					: `Up to ${formatNaira(filters.maxPrice ?? 0)}`
		chips.push({ key: "price", label, clear: { min: undefined, max: undefined } })
	}
	if (filters.inStock) chips.push({ key: "stock", label: "In stock", clear: { stock: undefined } })
	return chips
}

type ActiveFiltersProps = {
	filters: ShopFilterState
	facets?: ShopFacetsDTO
	onRemove: (updates: Record<string, undefined>) => void
	onClearAll: () => void
}

/** One removable chip per active filter, above the grid. */
export const ActiveFilters = ({ filters, facets, onRemove, onClearAll }: ActiveFiltersProps) => {
	const chips = chipsFor(filters, facets)
	if (chips.length === 0) return null
	return (
		<ul className="flex flex-wrap items-center gap-2" aria-label="Active filters">
			{chips.map((chip) => (
				<li key={chip.key}>
					<button
						type="button"
						onClick={() => onRemove(chip.clear)}
						className="flex h-8 items-center gap-2 border border-foreground px-3 font-mono text-[11px] uppercase tracking-[0.06em] transition-colors hover:bg-foreground hover:text-background"
						aria-label={`Remove filter: ${chip.label}`}
					>
						{chip.label}
						<X className="size-3" aria-hidden />
					</button>
				</li>
			))}
			{chips.length > 1 ? (
				<li>
					<button type="button" onClick={onClearAll} className="label px-2 text-foreground underline underline-offset-4">
						Clear all
					</button>
				</li>
			) : null}
		</ul>
	)
}
