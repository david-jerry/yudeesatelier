"use server"

import { sanitizeRichText } from "@/lib/sanitize"
import { and, asc, count, desc, eq, exists, gt, ilike, max, ne, sql, type SQL } from "drizzle-orm"
import { z } from "zod"
import db from "@/db"
import { product, productImage, productSizeVariant, tag } from "@/db/models/product"
import { toKobo, toNairaString } from "@/lib/money"
import { cacheManager } from "@/lib/redis"
import { toErrorResponse } from "@/lib/session"
import { SIZE_CODES, shopQuerySchema, type ShopQuery } from "@/lib/validation/shop"
import type { APIResponse, PaginatedData } from "@/types/api"
import type { ProductCardDTO, ProductDetailDTO, ShopFacetsDTO, SizeCode } from "@/types/store"

const TTL = 600 // seconds; every product write invalidates the "storefront" tag anyway
const STORE_TAGS = ["storefront", "products_list"]
const NEW_FOR_DAYS = 30

const ok = <T>(data: T, message = "OK"): APIResponse<T> => ({ success: true, message, data, timestamp: new Date() })
const fail = <T>(error: unknown, message: string): APIResponse<T> =>
    toErrorResponse<T>(error, { message, code: "STOREFRONT_ERROR" })

// ── Shared shaping ─────────────────────────────────────────────────────────────

/** Columns + relations every product card needs, loaded in the same query. */
const CARD_QUERY = {
    columns: { id: true, slug: true, name: true, basePrice: true, stock: true, createdAt: true } as const,
    with: {
        tag: { columns: { slug: true, name: true } as const },
        images: { columns: { url: true } as const, orderBy: asc(productImage.createdAt), limit: 2 },
        sizeVariants: { columns: { extraAmount: true } as const },
    },
}

type CardRow = {
    id: string
    slug: string
    name: string
    basePrice: string
    stock: number
    createdAt: Date
    tag: { slug: string; name: string } | null
    images: { url: string }[]
    sizeVariants: { extraAmount: string }[]
}

const isNew = (createdAt: Date) => Date.now() - new Date(createdAt).getTime() < NEW_FOR_DAYS * 86_400_000

const toCard = (row: CardRow): ProductCardDTO => {
    const base = toKobo(row.basePrice)
    const minExtra = row.sizeVariants.length > 0 ? Math.min(...row.sizeVariants.map((v) => toKobo(v.extraAmount))) : 0
    return {
        id: row.id,
        slug: row.slug,
        name: row.name,
        priceFrom: base + minExtra,
        images: row.images.map((i) => ({ url: i.url, alt: row.name })),
        tag: row.tag ? { slug: row.tag.slug, name: row.tag.name } : null,
        soldOut: row.stock <= 0,
        isNew: isNew(row.createdAt),
    }
}

/**
 * The "from" price shown on cards: base price + the cheapest size's extra. Price sorting
 * and price cursors use this same expression so the order matches what shoppers see.
 */
// The subquery uses its own alias: inside relational queries drizzle rewrites column refs to the outer table.
const priceFromSql = sql<string>`(${product.basePrice} + coalesce((select min(psv.extra_amount) from product_size_variant psv where psv.product_id = ${product.id}), 0))`

const SIZE_ORDER = new Map<SizeCode, number>(SIZE_CODES.map((s, i) => [s, i]))

// ── Cursor (keyset) pagination ─────────────────────────────────────────────────

const cursorSchema = z.object({ v: z.string().min(1).max(64), id: z.string().min(1).max(64) })
type Cursor = z.infer<typeof cursorSchema>

const encodeCursor = (c: Cursor) => Buffer.from(JSON.stringify(c)).toString("base64url")
const decodeCursor = (raw?: string): Cursor | null => {
    if (!raw) return null
    try {
        return cursorSchema.parse(JSON.parse(Buffer.from(raw, "base64url").toString("utf8")))
    } catch {
        return null
    }
}

// ── Actions ────────────────────────────────────────────────────────────────────

/** The shop grid: filtered, sorted, cursor-paginated product cards. */
export async function getShopProducts(query: ShopQuery): Promise<APIResponse<PaginatedData<ProductCardDTO>>> {
    try {
        const q = shopQuerySchema.parse(query)
        const cursor = decodeCursor(q.cursor)
        const key = `storefront:shop:${JSON.stringify({ ...q, cursor: q.cursor ?? null })}`

        const data = await cacheManager.wrap(
            key,
            async () => {
                const filters: SQL[] = []
                if (q.tag) filters.push(eq(product.tagId, q.tag))
                if (q.search) filters.push(ilike(product.name, `%${q.search.replace(/[%_]/g, "\\$&")}%`))
                if (q.minPrice) filters.push(sql`${priceFromSql} >= ${toNairaString(q.minPrice)}::numeric`)
                if (q.maxPrice) filters.push(sql`${priceFromSql} <= ${toNairaString(q.maxPrice)}::numeric`)
                if (q.inStock) filters.push(gt(product.stock, 0))
                if (q.size) {
                    filters.push(
                        exists(
                            db
                                .select({ one: sql`1` })
                                .from(productSizeVariant)
                                .where(and(eq(productSizeVariant.productId, product.id), eq(productSizeVariant.size, q.size))),
                        ),
                    )
                }

                let orderBy: SQL[]
                if (q.sort === "new") {
                    // Pass the UTC ISO string: a JS Date would be sent with the local offset,
                    // which a timestamp-without-time-zone column silently ignores.
                    if (cursor) filters.push(sql`(${product.createdAt}, ${product.id}) < (${cursor.v}::timestamp, ${cursor.id})`)
                    orderBy = [desc(product.createdAt), desc(product.id)]
                } else {
                    const dir = q.sort === "price-asc" ? sql`>` : sql`<`
                    if (cursor) filters.push(sql`(${priceFromSql}, ${product.id}) ${dir} (${cursor.v}::numeric, ${cursor.id})`)
                    orderBy =
                        q.sort === "price-asc"
                            ? [asc(priceFromSql), asc(product.id)]
                            : [desc(priceFromSql), desc(product.id)]
                }

                const rows = (await db.query.product.findMany({
                    ...CARD_QUERY,
                    where: filters.length > 0 ? and(...filters) : undefined,
                    orderBy,
                    limit: q.limit + 1,
                })) as CardRow[]

                const hasMore = rows.length > q.limit
                const page = hasMore ? rows.slice(0, q.limit) : rows
                const last = page[page.length - 1]
                const nextCursor =
                    hasMore && last
                        ? encodeCursor({
                              v: q.sort === "new" ? new Date(last.createdAt).toISOString() : toNairaString(toCard(last).priceFrom),
                              id: last.id,
                          })
                        : undefined

                return { records: page.map(toCard), pagination: { nextCursor, hasMore, prevCursor: q.cursor } }
            },
            q.search ? 120 : TTL,
            STORE_TAGS,
        )
        return ok(data)
    } catch (error) {
        return fail(error, "We couldn't load the collection")
    }
}

/** Filter options for the shop: categories with counts, sizes in use, price ceiling. */
export async function getShopFacets(): Promise<APIResponse<ShopFacetsDTO>> {
    try {
        const data = await cacheManager.wrap(
            "storefront:facets",
            async () => {
                const [tags, sizes, [price]] = await Promise.all([
                    db
                        .select({ slug: tag.slug, name: tag.name, count: count(product.id) })
                        .from(tag)
                        .leftJoin(product, eq(product.tagId, tag.slug))
                        .groupBy(tag.slug, tag.name)
                        .orderBy(asc(tag.name)),
                    db.selectDistinct({ size: productSizeVariant.size }).from(productSizeVariant),
                    db
                        .select({ top: max(sql<string>`${product.basePrice} + coalesce(${productSizeVariant.extraAmount}, 0)`) })
                        .from(product)
                        .leftJoin(productSizeVariant, eq(productSizeVariant.productId, product.id)),
                ])
                return {
                    tags: tags.map((t) => ({ slug: t.slug, name: t.name, count: Number(t.count) })),
                    sizes: sizes
                        .map((s) => s.size as SizeCode)
                        .sort((a, b) => (SIZE_ORDER.get(a) ?? 0) - (SIZE_ORDER.get(b) ?? 0)),
                    priceMax: price?.top ? toKobo(Number(price.top).toFixed(2)) : 0,
                }
            },
            TTL,
            STORE_TAGS,
        )
        return ok(data)
    } catch (error) {
        return fail(error, "We couldn't load the filters")
    }
}

const slugSchema = z.string().trim().min(1).max(200)

/** One product with every size, its measurements and sanitised description. */
export async function getProductDetail(slug: string): Promise<APIResponse<ProductDetailDTO>> {
    try {
        const safeSlug = slugSchema.parse(slug)
        const data = await cacheManager.wrap(
            `storefront:product:${safeSlug}`,
            async () => {
                const row = await db.query.product.findFirst({
                    where: eq(product.slug, safeSlug),
                    columns: { id: true, slug: true, name: true, description: true, basePrice: true, stock: true, createdAt: true },
                    with: {
                        tag: { columns: { slug: true, name: true } },
                        images: { columns: { url: true }, orderBy: [asc(productImage.createdAt)] },
                        sizeVariants: {
                            columns: { id: true, size: true, extraAmount: true },
                            with: { measurements: { columns: { key: true, value: true, unit: true } } },
                        },
                    },
                })
                if (!row) return null
                const base = toKobo(row.basePrice)
                const detail: ProductDetailDTO = {
                    ...toCard({ ...row, sizeVariants: row.sizeVariants } as CardRow),
                    images: row.images.map((i) => ({ url: i.url, alt: row.name })),
                    description: row.description ? sanitizeRichText(row.description) : null,
                    stock: row.stock,
                    variants: row.sizeVariants
                        .map((v) => ({
                            id: v.id,
                            size: v.size as SizeCode,
                            price: base + toKobo(v.extraAmount),
                            measurements: v.measurements.map((m) => ({ key: m.key, value: m.value, unit: m.unit })),
                        }))
                        .sort((a, b) => (SIZE_ORDER.get(a.size) ?? 0) - (SIZE_ORDER.get(b.size) ?? 0)),
                }
                return detail
            },
            TTL,
            [...STORE_TAGS, `product:${safeSlug}`],
        )
        if (!data) return { success: false, message: "Product not found", error_code: "NOT_FOUND", timestamp: new Date() }
        return ok(data)
    } catch (error) {
        return fail(error, "We couldn't load this piece")
    }
}

/** "You might also like": same category first, then newest; never the product itself. */
export async function getRelatedProducts(slug: string, limit = 4): Promise<APIResponse<ProductCardDTO[]>> {
    try {
        const safeSlug = slugSchema.parse(slug)
        const take = z.number().int().min(1).max(12).parse(limit)
        const data = await cacheManager.wrap(
            `storefront:related:${safeSlug}:${take}`,
            async () => {
                const sameTag = db.select({ tagId: product.tagId }).from(product).where(eq(product.slug, safeSlug))
                const rows = (await db.query.product.findMany({
                    ...CARD_QUERY,
                    where: ne(product.slug, safeSlug),
                    orderBy: [
                        sql`case when ${product.tagId} is not distinct from (${sameTag}) then 0 else 1 end`,
                        desc(product.createdAt),
                    ],
                    limit: take,
                })) as CardRow[]
                return rows.map(toCard)
            },
            TTL,
            STORE_TAGS,
        )
        return ok(data)
    } catch (error) {
        return fail(error, "We couldn't load suggestions")
    }
}

/** Newest pieces for the home page. */
export async function getNewArrivals(limit = 4): Promise<APIResponse<ProductCardDTO[]>> {
    try {
        const take = z.number().int().min(1).max(12).parse(limit)
        const data = await cacheManager.wrap(
            `storefront:new:${take}`,
            async () => {
                const rows = (await db.query.product.findMany({
                    ...CARD_QUERY,
                    orderBy: [desc(product.createdAt)],
                    limit: take,
                })) as CardRow[]
                return rows.map(toCard)
            },
            TTL,
            STORE_TAGS,
        )
        return ok(data)
    } catch (error) {
        return fail(error, "We couldn't load new arrivals")
    }
}
