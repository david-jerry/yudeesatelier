import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query"
import { getNewArrivals, getShopFacets, getShopProducts } from "@/actions/storefront"
import { queryKeys } from "@/lib/query-keys"
import { SHOP_PAGE_SIZE } from "@/lib/shop-constants"
import { unwrap } from "@/lib/unwrap"
import type { ShopQuery } from "@/lib/validation/shop"

export type ShopFilters = Omit<ShopQuery, "cursor" | "limit">

/** One definition for the shop grid, used by the server prefetch and the client hook. */
export const shopProductsOptions = (filters: ShopFilters) =>
	infiniteQueryOptions({
		queryKey: queryKeys.shop.list(filters),
		initialPageParam: undefined as string | undefined,
		queryFn: async ({ pageParam }) =>
			unwrap(await getShopProducts({ ...filters, cursor: pageParam, limit: SHOP_PAGE_SIZE })),
		getNextPageParam: (lastPage) => (lastPage.pagination.hasMore ? lastPage.pagination.nextCursor : undefined),
		staleTime: 60_000,
	})

export const shopFacetsOptions = () =>
	queryOptions({
		queryKey: queryKeys.shop.facets(),
		queryFn: async () => unwrap(await getShopFacets()),
		staleTime: 5 * 60_000,
	})

export const newArrivalsOptions = (limit = 4) =>
	queryOptions({
		queryKey: queryKeys.shop.newIn(),
		queryFn: async () => unwrap(await getNewArrivals(limit)),
		staleTime: 5 * 60_000,
	})
