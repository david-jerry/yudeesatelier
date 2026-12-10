import type { Metadata } from "next"
import { Suspense } from "react"
import { dehydrate, HydrationBoundary } from "@tanstack/react-query"
import { getShopFacets, getShopProducts } from "@/actions/storefront"
import { getQueryClient } from "@/providers/GetQueryClient"
import { queryKeys } from "@/lib/query-keys"
import { parseShopParams, recordParams, toShopQuery } from "@/lib/shop-params"
import { SHOP_PAGE_SIZE } from "@/lib/shop-constants"
import { unwrap } from "@/lib/unwrap"
import { ShopView } from "./_components/ShopView"

export const metadata: Metadata = {
	title: "Shop · Yudee's Atelier",
	description: "Every piece in the Yudee's Atelier collection, cut to order and finished by hand.",
}

type ShopPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function ShopPage({ searchParams }: ShopPageProps) {
	const filters = toShopQuery(parseShopParams(recordParams(await searchParams)))
	const queryClient = getQueryClient()

	// Server-render the first page so the grid paints without a loading state.
	await Promise.all([
		queryClient.prefetchInfiniteQuery({
			queryKey: queryKeys.shop.list(filters),
			initialPageParam: undefined as string | undefined,
			queryFn: async () => unwrap(await getShopProducts({ ...filters, limit: SHOP_PAGE_SIZE })),
		}),
		queryClient.prefetchQuery({
			queryKey: queryKeys.shop.facets(),
			queryFn: async () => unwrap(await getShopFacets()),
		}),
	])

	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<Suspense>
				<ShopView />
			</Suspense>
		</HydrationBoundary>
	)
}
