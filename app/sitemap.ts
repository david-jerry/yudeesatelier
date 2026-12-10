import type { MetadataRoute } from "next"
import { getCatalog, type CatalogItem } from "@/db/services/catalog"
import { CLogger } from "@/lib/logger"
import { absoluteUrl, productUrl } from "@/lib/seo/site"

export const dynamic = "force-dynamic"

const STATIC_PAGES: { path: string; priority: number; changeFrequency: "daily" | "weekly" | "monthly" }[] = [
	{ path: "/", priority: 1, changeFrequency: "weekly" },
	{ path: "/shop", priority: 0.9, changeFrequency: "daily" },
	{ path: "/about", priority: 0.6, changeFrequency: "monthly" },
	{ path: "/events", priority: 0.6, changeFrequency: "weekly" },
	{ path: "/terms", priority: 0.2, changeFrequency: "monthly" },
	{ path: "/privacy", priority: 0.2, changeFrequency: "monthly" },
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	let catalog: CatalogItem[] = []
	try {
		catalog = await getCatalog()
	} catch (error) {
		CLogger.error("[seo] sitemap: catalog unavailable", error)
	}
	return [
		...STATIC_PAGES.map((page) => ({
			url: absoluteUrl(page.path),
			changeFrequency: page.changeFrequency,
			priority: page.priority,
		})),
		...catalog.map((item) => ({
			url: productUrl(item.slug),
			lastModified: item.updatedAt,
			changeFrequency: "weekly" as const,
			priority: 0.8,
			...(item.image ? { images: [item.image] } : {}),
		})),
	]
}
