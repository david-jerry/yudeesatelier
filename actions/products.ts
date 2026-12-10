"use server"

import { and, desc, eq, ilike, inArray, lt, notInArray, or, sql } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import db, { type DbTransaction } from "@/db"
import {
    fullProductInsertSchema,
    fullProductUpdateSchema,
    product,
    productImage,
    productMeasurement,
    productSizeVariant,
    tag,
    tagInsertSchema,
    type FullProduct,
    type FullProductInsertValues,
    type FullProductUpdateValues,
    type Product,
    type Tag,
    type TagInsertValues,
} from "@/db/models/product"
import { orderItem } from "@/db/models/order"
import { inngest } from "@/inngest/client"
import { CLogger } from "@/lib/logger"
import { cacheManager } from "@/lib/redis"
import { requireStaff, toErrorResponse } from "@/lib/session"
import type { APIResponse, PaginatedAPIResponse } from "@/types/api"

type UploadFile = { base64Data: string; fileName: string }

const uploadsSchema = z
    .array(z.object({ base64Data: z.string().startsWith("data:image/").max(7_000_000), fileName: z.string().max(200) }))
    .max(12)

const listSchema = z.object({
    cursor: z.iso.datetime().optional(),
    limit: z.number().int().min(1).max(50).default(10),
    search: z.string().trim().max(80).default(""),
})

/** Staff: searchable, cursor-paginated product list with every relation the editor needs. */
export async function getProducts(params: z.input<typeof listSchema>): Promise<PaginatedAPIResponse<FullProduct>> {
    try {
        await requireStaff()
        const { cursor, limit, search } = listSchema.parse(params)
        const term = search.toLowerCase()
        const data = await cacheManager.wrap(
            `admin:products:list:${cursor ?? "head"}:limit:${limit}:q:${term || "none"}`,
            async () => {
                const filters = []
                if (cursor) filters.push(lt(product.createdAt, new Date(cursor)))
                if (term) {
                    filters.push(
                        or(
                            ilike(product.name, `%${term}%`),
                            ilike(product.slug, `%${term}%`),
                            ilike(product.description, `%${term}%`),
                        ),
                    )
                }
                const rows = (await db.query.product.findMany({
                    where: filters.length > 0 ? and(...filters) : undefined,
                    with: { tag: true, images: true, sizeVariants: { with: { measurements: true } } },
                    limit: limit + 1,
                    orderBy: [desc(product.createdAt)],
                })) as FullProduct[]
                const hasMore = rows.length > limit
                const records = hasMore ? rows.slice(0, limit) : rows
                const last = records[records.length - 1]
                return {
                    records,
                    pagination: {
                        nextCursor: hasMore && last ? new Date(last.createdAt).toISOString() : undefined,
                        hasMore,
                        prevCursor: cursor,
                    },
                }
            },
            term ? 300 : 1800,
            ["products_list", "admin_products", "admin_dashboard"],
        )
        return { success: true, message: "Products loaded", data, timestamp: new Date() }
    } catch (error) {
        return toErrorResponse(error, { message: "Couldn't load products", code: "SYNC_ERROR" })
    }
}

/**
 * Staff: delete a product. Refused when the product appears in any order, because
 * order history must survive (set its stock to 0 to stop selling it instead).
 */
export async function deleteProduct(id: string): Promise<APIResponse<null>> {
    try {
        await requireStaff()
        const productId = z.string().min(1).parse(id)

        const piece = await db.query.product.findFirst({
            where: eq(product.id, productId),
            columns: { id: true, slug: true, tagId: true },
            with: { images: { columns: { urlId: true } } },
        })
        if (!piece) return { success: false, message: "Product not found", error_code: "NOT_FOUND", timestamp: new Date() }

        const [ordered] = await db.select({ n: sql<number>`count(*)::int` }).from(orderItem).where(eq(orderItem.productId, productId))
        if (ordered.n > 0) {
            return {
                success: false,
                message: "This piece is in past orders, so it can't be deleted. Set its stock to 0 to stop selling it.",
                error_code: "IN_ORDERS",
                timestamp: new Date(),
            }
        }

        await db.delete(product).where(eq(product.id, productId))
        if (piece.images.length > 0) {
            await inngest.send({ name: "file/delete.cloud", data: { publicIds: piece.images.map((i) => i.urlId) } })
        }
        await purgeProductCaches(piece.id, piece.slug, piece.tagId ?? undefined)
        return { success: true, message: "Product deleted", data: null, timestamp: new Date() }
    } catch (error) {
        return toErrorResponse(error, { message: "Couldn't delete the product", code: "DELETE_FAILURE" })
    }
}

/** Staff: create a category. */
export async function createTag(values: TagInsertValues): Promise<APIResponse<Tag>> {
    try {
        await requireStaff()
        const validated = tagInsertSchema.parse(values)
        const [created] = await db.insert(tag).values(validated).onConflictDoNothing().returning()
        if (!created) return { success: false, message: "That category already exists", error_code: "DUPLICATE", timestamp: new Date() }
        await Promise.all([cacheManager.invalidateByTag("tags"), cacheManager.invalidateByTag("storefront")])
        return { success: true, message: "Category created", data: created, timestamp: new Date() }
    } catch (error) {
        return toErrorResponse(error, { message: "Couldn't create the category", code: "TAG_CREATE_FAILED" })
    }
}

/** All categories, for the product form. */
export async function getTagsAction(): Promise<APIResponse<Tag[]>> {
    try {
        const tags = await cacheManager.wrap("tags:all_list", () => db.query.tag.findMany({ orderBy: [tag.name] }), 3600, ["tags"])
        return { success: true, message: "Tags loaded", data: tags, timestamp: new Date() }
    } catch (error) {
        return toErrorResponse(error, { message: "Couldn't load categories", code: "FETCH_TAGS_ERROR" })
    }
}

// ── Writes ─────────────────────────────────────────────────────────────────────

const tagNameFromSlug = (slug: string) => slug.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())

type VariantInput = FullProductInsertValues["sizeVariants"][number]

/** Insert sizes and their measurements with one multi-row insert per table. */
async function insertVariants(tx: DbTransaction, productId: string, variants: VariantInput[]) {
    if (variants.length === 0) return
    const inserted = await tx
        .insert(productSizeVariant)
        .values(variants.map((v) => ({ productId, size: v.size, extraAmount: v.extraAmount })))
        .returning({ id: productSizeVariant.id })
    const measurements = variants.flatMap((v, i) =>
        v.measurements.map((m) => ({ productSizeVariantId: inserted[i].id, key: m.key, value: m.value, unit: m.unit })),
    )
    if (measurements.length > 0) await tx.insert(productMeasurement).values(measurements)
}

const queueUploads = async (productId: string, slug: string, files: UploadFile[]) => {
    if (files.length === 0) return
    await inngest.send({
        name: "file/process.upload",
        data: {
            files,
            targetTable: "productImage",
            urlColumn: "url",
            idColumn: "urlId",
            linkColumn: "productId",
            linkId: productId,
            folder: `products/${slug}`,
        },
    })
}

/** Staff: create a product with sizes and measurements in one transaction. */
export async function createFullProduct(values: FullProductInsertValues, base64Images: UploadFile[]): Promise<APIResponse<Product>> {
    try {
        await requireStaff()
        const input = fullProductInsertSchema.parse(values)
        const uploads = uploadsSchema.parse(base64Images)

        const created = await db.transaction(async (tx) => {
            if (input.tagId) {
                await tx.insert(tag).values({ name: tagNameFromSlug(input.tagId), slug: input.tagId }).onConflictDoNothing()
            }
            const [row] = await tx
                .insert(product)
                .values({
                    name: input.name,
                    slug: input.slug,
                    description: input.description,
                    basePrice: input.basePrice,
                    stock: input.stock,
                    featured: input.featured ?? false,
                    tagId: input.tagId,
                })
                .onConflictDoNothing()
                .returning()
            if (!row) return null
            await insertVariants(tx, row.id, input.sizeVariants)
            return row
        })
        if (!created) return { success: false, message: "A product with this name or slug already exists.", error_code: "DUPLICATE", timestamp: new Date() }

        await queueUploads(created.id, created.slug, uploads)
        await purgeProductCaches(created.id, created.slug, created.tagId ?? undefined)
        return {
            success: true,
            message: uploads.length > 0 ? "Product saved. Images are uploading." : "Product saved.",
            data: created,
            timestamp: new Date(),
        }
    } catch (error) {
        return toErrorResponse(error, { message: "Couldn't save the product", code: "PRODUCT_CREATE_FAILED" })
    }
}

/**
 * Staff: update a product, its sizes and measurements. Every table is written with a
 * fixed number of statements (no per-row queries). Sizes removed in the form are
 * deleted unless they appear in orders.
 */
export async function updateFullProduct(
    values: FullProductUpdateValues,
    newImages: UploadFile[] = [],
    imagesToDelete: string[] = [],
): Promise<APIResponse<{ id: string; keptSizes: number }>> {
    try {
        await requireStaff()
        const input = fullProductUpdateSchema.parse(values)
        const uploads = uploadsSchema.parse(newImages)
        const removeImages = z.array(z.string().min(1)).max(50).parse(imagesToDelete)

        const before = await db.query.product.findFirst({
            where: eq(product.id, input.id),
            columns: { slug: true, tagId: true },
            with: { sizeVariants: { columns: { id: true } } },
        })
        if (!before) return { success: false, message: "Product not found", error_code: "NOT_FOUND", timestamp: new Date() }

        const result = await cacheManager.withLock(`product:update:${input.id}`, () =>
            db.transaction(async (tx) => {
                const { id, sizeVariants } = input
                const editable = { name: input.name, slug: input.slug, description: input.description, basePrice: input.basePrice, stock: input.stock, featured: input.featured, tagId: input.tagId }
                const patch = Object.fromEntries(Object.entries(editable).filter(([, v]) => v !== undefined && v !== null)) as Partial<typeof editable>
                if (typeof patch.tagId === "string") {
                    await tx.insert(tag).values({ name: tagNameFromSlug(patch.tagId), slug: patch.tagId }).onConflictDoNothing()
                }
                if (Object.keys(patch).length > 0) await tx.update(product).set(patch).where(eq(product.id, id))

                let keptSizes = 0
                if (sizeVariants) {
                    const ownIds = new Set(before.sizeVariants.map((v) => v.id))
                    const existing = sizeVariants.filter((v) => v.id && ownIds.has(v.id))
                    const fresh = sizeVariants.filter((v) => !v.id || !ownIds.has(v.id))
                    const keepIds = existing.map((v) => v.id!)

                    // Removed sizes: delete the ones never ordered; keep the rest for history.
                    const removable = await tx
                        .select({ id: productSizeVariant.id })
                        .from(productSizeVariant)
                        .where(
                            and(
                                eq(productSizeVariant.productId, id),
                                keepIds.length > 0 ? notInArray(productSizeVariant.id, keepIds) : undefined,
                                sql`not exists (select 1 from ${orderItem} where ${orderItem.sizeVariantId} = ${productSizeVariant.id})`,
                            ),
                        )
                    const removedCount = before.sizeVariants.length - keepIds.length
                    keptSizes = removedCount - removable.length
                    if (removable.length > 0) {
                        await tx.delete(productSizeVariant).where(inArray(productSizeVariant.id, removable.map((r) => r.id)))
                    }

                    if (existing.length > 0) {
                        // One UPDATE for every kept size.
                        await tx.execute(sql`
                            UPDATE product_size_variant AS v
                            SET size = x.size::product_size_variant_enum, extra_amount = x.extra::numeric, updated_at = now()
                            FROM (VALUES ${sql.join(
                                existing.map((v) => sql`(${v.id}, ${v.size}, ${v.extraAmount})`),
                                sql`, `,
                            )}) AS x(id, size, extra)
                            WHERE v.id = x.id
                        `)
                        // Replace their measurements: one delete + one multi-row insert.
                        await tx.delete(productMeasurement).where(inArray(productMeasurement.productSizeVariantId, keepIds))
                        const rows = existing.flatMap((v) =>
                            v.measurements.map((m) => ({ productSizeVariantId: v.id!, key: m.key, value: m.value, unit: m.unit })),
                        )
                        if (rows.length > 0) await tx.insert(productMeasurement).values(rows)
                    }
                    await insertVariants(tx, id, fresh)
                }

                if (removeImages.length > 0) {
                    await tx.delete(productImage).where(and(eq(productImage.productId, id), inArray(productImage.urlId, removeImages)))
                }
                return { id, keptSizes }
            }),
        )

        if (removeImages.length > 0) await inngest.send({ name: "file/delete.cloud", data: { publicIds: removeImages } })
        await queueUploads(input.id, input.slug ?? before.slug, uploads)
        await purgeProductCaches(input.id, input.slug ?? before.slug, input.tagId ?? before.tagId ?? undefined, before.slug, before.tagId ?? undefined)

        return {
            success: true,
            message:
                result.keptSizes > 0
                    ? `Product updated. ${result.keptSizes} removed size(s) are in past orders and were kept.`
                    : "Product updated.",
            data: result,
            timestamp: new Date(),
        }
    } catch (error) {
        CLogger.error("[products] update failed", { error })
        return toErrorResponse(error, { message: "Couldn't update the product", code: "PRODUCT_UPDATE_ERR" })
    }
}

/** Keep storefront and admin in step after any product write. */
async function purgeProductCaches(productId?: string, slug?: string, tagSlug?: string, oldSlug?: string, oldTagSlug?: string) {
    const tags = new Set(["products_list", "products", "featured_products", "admin_dashboard", "admin_products", "tags", "storefront"])
    if (productId) tags.add(`product:${productId}`)
    if (slug) tags.add(`product:${slug}`)
    if (oldSlug) tags.add(`product:${oldSlug}`)
    if (tagSlug) tags.add(`tag_products:${tagSlug}`)
    if (oldTagSlug) tags.add(`tag_products:${oldTagSlug}`)
    await Promise.all([...tags].map((t) => cacheManager.invalidateByTag(t)))
    revalidatePath("/", "layout")
}
