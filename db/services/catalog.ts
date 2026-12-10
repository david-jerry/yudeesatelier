/**
 * Read-only catalog feed for the sitemap, llms.txt and the products feed. NOT a
 * "use server" module. One query loads every product with its tag, first image and size
 * prices (no N+1); the result is cached under the storefront tag, so product writes
 * invalidate it.
 */
import { asc, desc } from "drizzle-orm"
import db from "@/db"
import { product, productImage } from "@/db/models/product"
import { toKobo, type Kobo } from "@/lib/money"
import { cacheManager } from "@/lib/redis"
import { productSummary } from "@/lib/seo/text"

/** Hard cap so a feed can never become an unbounded scan. */
const CATALOG_LIMIT = 1000
const TTL = 600

export type CatalogItem = {
	slug: string
	name: string
	summary: string
	category: string | null
	image: string | null
	priceFrom: Kobo
	priceTo: Kobo
	sizes: string[]
	inStock: boolean
	updatedAt: string
}

export const getCatalog = (): Promise<CatalogItem[]> =>
	cacheManager.wrap(
		"storefront:catalog",
		async () => {
			const rows = await db.query.product.findMany({
				columns: { slug: true, name: true, description: true, basePrice: true, stock: true, updatedAt: true },
				with: {
					tag: { columns: { name: true } },
					images: { columns: { url: true }, orderBy: asc(productImage.createdAt), limit: 1 },
					sizeVariants: { columns: { size: true, extraAmount: true } },
				},
				orderBy: [desc(product.createdAt)],
				limit: CATALOG_LIMIT,
			})
			return rows.map((row): CatalogItem => {
				const base = toKobo(row.basePrice)
				const prices = row.sizeVariants.length > 0 ? row.sizeVariants.map((v) => base + toKobo(v.extraAmount)) : [base]
				return {
					slug: row.slug,
					name: row.name,
					summary: productSummary(row.name, row.description, 300),
					category: row.tag?.name ?? null,
					image: row.images[0]?.url ?? null,
					priceFrom: Math.min(...prices),
					priceTo: Math.max(...prices),
					sizes: row.sizeVariants.map((v) => v.size),
					inStock: row.stock > 0,
					updatedAt: new Date(row.updatedAt).toISOString(),
				}
			})
		},
		TTL,
		["storefront", "products_list"],
	)
