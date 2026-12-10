import type { Metadata } from "next"
import { Suspense } from "react"
import { dehydrate, HydrationBoundary } from "@tanstack/react-query"
import { getQueryClient } from "@/providers/GetQueryClient"
import { parseShopParams, recordParams, toShopQuery } from "@/lib/shop-params"
import { shopFacetsOptions, shopProductsOptions } from "@/lib/shop-queries"
import { ShopView } from "./_components/ShopView"

export const metadata: Metadata = {
	title: "Shop · Yudee's Atelier",
	description: "Every piece in the Yudee's Atelier collection, cut to order and finished by hand.",
	alternates: { canonical: "/shop" },
}

type ShopPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function ShopPage({ searchParams }: ShopPageProps) {
	const filters = toShopQuery(parseShopParams(recordParams(await searchParams)))
	const queryClient = getQueryClient()

	// Server-render the first page so the grid paints without a loading state.
	await Promise.all([
		queryClient.prefetchInfiniteQuery(shopProductsOptions(filters)),
		queryClient.prefetchQuery(shopFacetsOptions()),
	])

	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<Suspense>
				<ShopView />
			</Suspense>
		</HydrationBoundary>
	)
}
