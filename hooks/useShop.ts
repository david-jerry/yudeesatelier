"use client"

import { useInfiniteQuery, useQuery } from "@tanstack/react-query"
import { getNewArrivals, getShopFacets, getShopProducts } from "@/actions/storefront"
import { queryKeys } from "@/lib/query-keys"
import { unwrap } from "@/lib/unwrap"
import type { ShopQuery } from "@/lib/validation/shop"
import { SHOP_PAGE_SIZE } from "@/lib/shop-constants"

export { SHOP_PAGE_SIZE }

type ShopFilters = Omit<ShopQuery, "cursor" | "limit">

/** Paginated product grid. Each page is one cursor step of SHOP_PAGE_SIZE. */
export const useShopProducts = (filters: ShopFilters) =>
	useInfiniteQuery({
		queryKey: queryKeys.shop.list(filters),
		initialPageParam: undefined as string | undefined,
		queryFn: async ({ pageParam }) =>
			unwrap(await getShopProducts({ ...filters, cursor: pageParam, limit: SHOP_PAGE_SIZE })),
		getNextPageParam: (lastPage) =>
			lastPage.pagination.hasMore ? lastPage.pagination.nextCursor : undefined,
		staleTime: 60_000,
	})

export const useShopFacets = () =>
	useQuery({
		queryKey: queryKeys.shop.facets(),
		queryFn: async () => unwrap(await getShopFacets()),
		staleTime: 5 * 60_000,
	})

export const useNewArrivals = (limit = 4) =>
	useQuery({
		queryKey: queryKeys.shop.newIn(),
		queryFn: async () => unwrap(await getNewArrivals(limit)),
		staleTime: 5 * 60_000,
	})
