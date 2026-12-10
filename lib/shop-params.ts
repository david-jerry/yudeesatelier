import { SIZE_CODES, type ShopQuery } from "@/lib/validation/shop"
import type { ShopSort } from "@/types/store"

export type ShopFilterState = {
	tag?: string
	size?: (typeof SIZE_CODES)[number]
	maxPrice?: number // kobo
	sort: ShopSort
	search?: string
}

const SORTS: ShopSort[] = ["new", "price-asc", "price-desc"]

type ParamSource = { get: (key: string) => string | null }

/** URL search params → validated filter state. Unknown values are dropped, never trusted. */
export const parseShopParams = (params: ParamSource): ShopFilterState => {
	const size = params.get("size")?.toUpperCase()
	const sort = params.get("sort") as ShopSort | null
	const maxPrice = Number(params.get("max"))
	const search = params.get("q")?.trim().slice(0, 80)
	return {
		tag: params.get("tag")?.slice(0, 80) || undefined,
		size: SIZE_CODES.find((code) => code === size),
		maxPrice: Number.isInteger(maxPrice) && maxPrice > 0 ? maxPrice : undefined,
		sort: sort && SORTS.includes(sort) ? sort : "new",
		search: search || undefined,
	}
}

export const toShopQuery = (state: ShopFilterState): Omit<ShopQuery, "cursor" | "limit"> => ({
	tag: state.tag,
	size: state.size,
	maxPrice: state.maxPrice,
	sort: state.sort,
	search: state.search,
})

/** Record → ParamSource, for server components that receive searchParams as an object. */
export const recordParams = (record: Record<string, string | string[] | undefined>): ParamSource => ({
	get: (key) => {
		const value = record[key]
		return Array.isArray(value) ? (value[0] ?? null) : (value ?? null)
	},
})
