import type { Metadata } from "next"
import { getNewArrivals, getShopFacets } from "@/actions/storefront"
import { HomeHero } from "./_home/HomeHero"
import { CategoryIndex, EditorialSplit, NewInSection, ProcessSection } from "./_home/HomeSections"

export const revalidate = 300

export const metadata: Metadata = { alternates: { canonical: "/" } }

export default async function HomePage() {
	const [newIn, facets] = await Promise.all([getNewArrivals(4), getShopFacets()])
	const products = newIn.data ?? []

	return (
		<>
			<HomeHero />
			<NewInSection products={products} />
			<EditorialSplit product={products[1] ?? products[0]} />
			<CategoryIndex facets={facets.data} />
			<ProcessSection />
		</>
	)
}
