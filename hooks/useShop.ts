"use client"

import { useInfiniteQuery, useQuery } from "@tanstack/react-query"
import { newArrivalsOptions, shopFacetsOptions, shopProductsOptions, type ShopFilters } from "@/lib/shop-queries"

export { SHOP_PAGE_SIZE } from "@/lib/shop-constants"

/** Paginated product grid. Each page is one cursor step of SHOP_PAGE_SIZE. */
export const useShopProducts = (filters: ShopFilters) => useInfiniteQuery(shopProductsOptions(filters))

export const useShopFacets = () => useQuery(shopFacetsOptions())

export const useNewArrivals = (limit = 4) => useQuery(newArrivalsOptions(limit))
