"use server"

import { and, desc, eq, ilike, inArray, lt, or } from "drizzle-orm"
import { customAlphabet } from "nanoid"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import db from "@/db"
import { product, productSizeVariant } from "@/db/models/product"
import { bulkRequest, type BulkRequest, type FullBulkRequest } from "@/db/models/request"
import { user } from "@/db/models/user"
import { cacheManager } from "@/lib/redis"
import { requireStaff, requireUser, toErrorResponse } from "@/lib/session"
import { recordIdSchema } from "@/lib/validation/dashboard"
import type { APIResponse, PaginatedAPIResponse } from "@/types/api"

const STATUSES = ["pending", "processing", "completed", "failed", "cancelled"] as const
const requestCode = customAlphabet("23456789ABCDEFGHJKLMNPQRSTUVWXYZ", 8)

const createSchema = z.object({
    items: z
        .array(
            z.object({
                productSizeId: z.string().min(1).max(64),
                quantity: z.coerce.number<number>().int().min(1).max(10_000),
            }),
        )
        .min(1, "Add at least one size")
        .max(50),
})

/** Signed-in shopper: request bulk quantities of one or more sizes. */
export async function createBulkRequest(values: { items: { productSizeId: string; quantity: string | number }[] }): Promise<APIResponse<BulkRequest[]>> {
    try {
        const me = await requireUser()
        const { items } = createSchema.parse(values)

        // Every size must exist (one query).
        const ids = [...new Set(items.map((i) => i.productSizeId))]
        const found = await db.select({ id: productSizeVariant.id }).from(productSizeVariant).where(inArray(productSizeVariant.id, ids))
        if (found.length !== ids.length) {
            return { success: false, message: "One of those sizes is no longer available", error_code: "UNKNOWN_ITEM", timestamp: new Date() }
        }

        // request_id is unique per row, so each line gets its own suffix under one batch code.
        const batch = `REQ-${requestCode()}`
        const created = await db
            .insert(bulkRequest)
            .values(
                items.map((item, i) => ({
                    requestId: items.length === 1 ? batch : `${batch}-${i + 1}`,
                    userId: me.id,
                    productSizeId: item.productSizeId,
                    quantity: String(item.quantity),
                    status: "pending" as const,
                })),
            )
            .returning()

        await purgeBulkRequestCaches(me.id)
        return { success: true, message: "Request sent. We'll be in touch shortly.", data: created, timestamp: new Date() }
    } catch (error) {
        return toErrorResponse(error, { message: "Couldn't send your request", code: "CREATE_ERROR" })
    }
}

/** Customer, plus the size and its product (for basePrice), loaded in one query. */
const REQUEST_RELATIONS = { user: true, productSize: { with: { product: true } } } as const

const listSchema = z.object({
    limit: z.number().int().min(1).max(50).default(10),
    cursor: z.iso.datetime().optional(),
    search: z.string().trim().max(80).optional(),
    status: z.enum(STATUSES).optional(),
})

/** Staff: every bulk request, newest first, searchable. */
export async function getBulkRequests(params: z.input<typeof listSchema>): Promise<PaginatedAPIResponse<FullBulkRequest>> {
    try {
        await requireStaff()
        const { limit, cursor, search, status } = listSchema.parse(params)
        const term = search?.toLowerCase() ?? ""
        const data = await cacheManager.wrap(
            `admin:bulk_requests:status:${status || "all"}:c:${cursor || "head"}:limit:${limit}:q:${term || "none"}`,
            async () => {
                const filters = []
                if (cursor) filters.push(lt(bulkRequest.createdAt, new Date(cursor)))
                if (status) filters.push(eq(bulkRequest.status, status))
                if (term) {
                    const users = db
                        .select({ id: user.id })
                        .from(user)
                        .where(or(ilike(user.name, `%${term}%`), ilike(user.email, `%${term}%`)))
                    const sizes = db
                        .select({ id: productSizeVariant.id })
                        .from(productSizeVariant)
                        .innerJoin(product, eq(product.id, productSizeVariant.productId))
                        .where(ilike(product.name, `%${term}%`))
                    filters.push(
                        or(
                            ilike(bulkRequest.requestId, `%${term}%`),
                            inArray(bulkRequest.userId, users),
                            inArray(bulkRequest.productSizeId, sizes),
                        ),
                    )
                }
                const rows = (await db.query.bulkRequest.findMany({
                    where: filters.length > 0 ? and(...filters) : undefined,
                    with: REQUEST_RELATIONS,
                    orderBy: [desc(bulkRequest.createdAt)],
                    limit: limit + 1,
                })) as FullBulkRequest[]
                const hasMore = rows.length > limit
                const records = hasMore ? rows.slice(0, limit) : rows
                const last = records[records.length - 1]
                return {
                    records,
                    pagination: {
                        nextCursor: hasMore && last ? new Date(last.createdAt).toISOString() : undefined,
                        prevCursor: cursor,
                        hasMore,
                    },
                }
            },
            term ? 300 : 1800,
            ["bulk_requests_list", "admin_dashboard", "bulk_requests"],
        )
        return { success: true, message: "Requests loaded", data, timestamp: new Date() }
    } catch (error) {
        return toErrorResponse(error, { message: "Couldn't load requests", code: "FETCH_ERROR" })
    }
}

/** Staff: one bulk request with its customer, size and product. Always read fresh. */
export async function getBulkRequest(id: string): Promise<APIResponse<FullBulkRequest>> {
    try {
        await requireStaff()
        const requestId = recordIdSchema.parse(id)
        const row = (await db.query.bulkRequest.findFirst({
            where: eq(bulkRequest.id, requestId),
            with: REQUEST_RELATIONS,
        })) as FullBulkRequest | undefined
        if (!row) return { success: false, message: "That request doesn't exist", error_code: "NOT_FOUND", timestamp: new Date() }
        return { success: true, message: "Request loaded", data: row, timestamp: new Date() }
    } catch (error) {
        return toErrorResponse(error, { message: "Couldn't load the request", code: "FETCH_ERROR" })
    }
}

const updateSchema = z.object({
    id: z.string().min(1).max(64),
    status: z.enum(STATUSES),
    errorMessage: z.string().trim().max(500).optional(),
})

/** Staff: move a bulk request to a new status. */
export async function updateBulkRequestStatus(id: string, status: string, errorMessage?: string): Promise<APIResponse<BulkRequest>> {
    try {
        await requireStaff()
        const input = updateSchema.parse({ id, status, errorMessage })
        const [updated] = await db
            .update(bulkRequest)
            .set({ status: input.status, errorMessage: input.errorMessage, updatedAt: new Date() })
            .where(eq(bulkRequest.id, input.id))
            .returning()
        if (!updated) return { success: false, message: "Request not found", error_code: "NOT_FOUND", timestamp: new Date() }
        await purgeBulkRequestCaches(updated.userId)
        return { success: true, message: `Request marked ${input.status}`, data: updated, timestamp: new Date() }
    } catch (error) {
        return toErrorResponse(error, { message: "Couldn't update the request", code: "UPDATE_ERROR" })
    }
}

async function purgeBulkRequestCaches(userId?: string) {
    await Promise.all([
        cacheManager.invalidateByTag("bulk_requests_list"),
        cacheManager.invalidateByTag("bulk_requests"),
        userId ? cacheManager.invalidateByTag(`user_requests:${userId}`) : Promise.resolve(),
    ])
    revalidatePath("/dashboard/requests")
}
