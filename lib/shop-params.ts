import { SIZE_CODES, type ShopQuery } from "@/lib/validation/shop"
import type { ShopSort } from "@/types/store"

export type ShopFilterState = {
	tag?: string
	size?: (typeof SIZE_CODES)[number]
	minPrice?: number // kobo
	maxPrice?: number // kobo
	inStock: boolean
	sort: ShopSort
	search?: string
}

export const SORT_OPTIONS: { value: ShopSort; label: string }[] = [
	{ value: "new", label: "Newest" },
	{ value: "price-asc", label: "Price, low to high" },
	{ value: "price-desc", label: "Price, high to low" },
]

type ParamSource = { get: (key: string) => string | null }

const positiveInt = (raw: string | null) => {
	const value = Number(raw)
	return Number.isInteger(value) && value > 0 ? value : undefined
}

/** URL search params → validated filter state. Unknown values are dropped, never trusted. */
export const parseShopParams = (params: ParamSource): ShopFilterState => {
	const size = params.get("size")?.toUpperCase()
	const sort = params.get("sort")
	const search = params.get("q")?.trim().slice(0, 80)
	const minPrice = positiveInt(params.get("min"))
	const maxPrice = positiveInt(params.get("max"))
	return {
		tag: params.get("tag")?.slice(0, 80) || undefined,
		size: SIZE_CODES.find((code) => code === size),
		minPrice,
		// An inverted range is ignored rather than returning nothing.
		maxPrice: maxPrice && minPrice && maxPrice < minPrice ? undefined : maxPrice,
		inStock: params.get("stock") === "1",
		sort: SORT_OPTIONS.find((option) => option.value === sort)?.value ?? "new",
		search: search || undefined,
	}
}

export const toShopQuery = (state: ShopFilterState): Omit<ShopQuery, "cursor" | "limit"> => ({
	tag: state.tag,
	size: state.size,
	minPrice: state.minPrice,
	maxPrice: state.maxPrice,
	inStock: state.inStock || undefined,
	sort: state.sort,
	search: state.search,
})

/** How many filters are narrowing the list (sort and search are not filters). */
export const countActiveFilters = (state: ShopFilterState): number =>
	[state.tag, state.size, state.minPrice ?? state.maxPrice, state.inStock || undefined].filter(Boolean).length

/** Record → ParamSource, for server components that receive searchParams as an object. */
export const recordParams = (record: Record<string, string | string[] | undefined>): ParamSource => ({
	get: (key) => {
		const value = record[key]
		return Array.isArray(value) ? (value[0] ?? null) : (value ?? null)
	},
})
