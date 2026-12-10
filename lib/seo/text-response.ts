import { getCatalog, type CatalogItem } from "@/db/services/catalog"
import { CLogger } from "@/lib/logger"

/** Serves a generated text file; falls back to an empty catalog if the database is down. */
export const catalogTextResponse = async (build: (catalog: CatalogItem[]) => string): Promise<Response> => {
	let catalog: CatalogItem[] = []
	try {
		catalog = await getCatalog()
	} catch (error) {
		CLogger.error("[seo] catalog unavailable", error)
	}
	return new Response(build(catalog), {
		headers: {
			"Content-Type": "text/markdown; charset=utf-8",
			"Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
		},
	})
}
