"use server"

import { and, avg, count, desc, eq, ilike, inArray, lt, or } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import db from "@/db"
import { review, type FullReview } from "@/db/models/reviews"
import { user } from "@/db/models/user"
import { cacheManager } from "@/lib/redis"
import { requireStaff, requireUser, toErrorResponse } from "@/lib/session"
import { recordIdSchema } from "@/lib/validation/dashboard"
import type { APIResponse, PaginatedAPIResponse } from "@/types/api"

const submitSchema = z.object({
    rating: z.number().int().min(1).max(5),
    comment: z.string().trim().max(2000).optional(),
})

const invalidateReviews = async () => {
    await Promise.all([cacheManager.invalidateByTag("reviews_list"), cacheManager.invalidateByTag("reviews_average")])
    revalidatePath("/dashboard/reviews")
}

/** Signed-in shopper: leave a review (held for approval). */
export async function submitReview(params: { rating: number; comment?: string; productSizeVariantId?: string }): Promise<APIResponse<null>> {
    try {
        const me = await requireUser()
        const input = submitSchema.parse(params)
        await db.insert(review).values({ userId: me.id, rating: input.rating, comment: input.comment, approved: false })
        await invalidateReviews()
        return { success: true, message: "Thank you — your review is awaiting approval", data: null, timestamp: new Date() }
    } catch (error) {
        return toErrorResponse(error, { message: "Couldn't submit your review", code: "SUBMISSION_ERROR" })
    }
}

const listSchema = z.object({
    cursor: z.iso.datetime().optional(),
    limit: z.number().int().min(1).max(50).default(20),
    search: z.string().trim().max(80).default(""),
})

/** Staff: all reviews, newest first, searchable by comment or reviewer. */
export async function getReviews(params: z.input<typeof listSchema>): Promise<PaginatedAPIResponse<FullReview>> {
    try {
        await requireStaff()
        const { cursor, limit, search } = listSchema.parse(params)
        const term = search.toLowerCase()
        const data = await cacheManager.wrap(
            `admin:reviews:list:cursor:${cursor ?? "head"}:limit:${limit}:q:${term || "none"}`,
            async () => {
                const filters = []
                if (cursor) filters.push(lt(review.createdAt, new Date(cursor)))
                if (term) {
                    const reviewers = db
                        .select({ id: user.id })
                        .from(user)
                        .where(or(ilike(user.name, `%${term}%`), ilike(user.email, `%${term}%`)))
                    filters.push(or(ilike(review.comment, `%${term}%`), inArray(review.userId, reviewers)))
                }
                const rows = (await db.query.review.findMany({
                    where: filters.length > 0 ? and(...filters) : undefined,
                    with: { user: true },
                    orderBy: [desc(review.createdAt)],
                    limit: limit + 1,
                })) as FullReview[]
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
            ["reviews_list", "admin_reviews", "reviews"],
        )
        return { success: true, message: "Reviews loaded", data, timestamp: new Date() }
    } catch (error) {
        return toErrorResponse(error, { message: "Couldn't load reviews", code: "FETCH_ERROR" })
    }
}

const idSchema = z.string().min(1).max(64)

/** Staff: one review with its author. Always read fresh. */
export async function getReview(reviewId: string): Promise<APIResponse<FullReview>> {
    try {
        await requireStaff()
        const id = recordIdSchema.parse(reviewId)
        const row = (await db.query.review.findFirst({ where: eq(review.id, id), with: { user: true } })) as FullReview | undefined
        if (!row) return { success: false, message: "That review doesn't exist", error_code: "NOT_FOUND", timestamp: new Date() }
        return { success: true, message: "Review loaded", data: row, timestamp: new Date() }
    } catch (error) {
        return toErrorResponse(error, { message: "Couldn't load the review", code: "FETCH_ERROR" })
    }
}

/** Staff: delete a review. */
export async function deleteReview(reviewId: string): Promise<APIResponse<null>> {
    try {
        await requireStaff()
        await db.delete(review).where(eq(review.id, idSchema.parse(reviewId)))
        await invalidateReviews()
        return { success: true, message: "Review deleted", data: null, timestamp: new Date() }
    } catch (error) {
        return toErrorResponse(error, { message: "Couldn't delete the review", code: "DELETION_ERROR" })
    }
}

/** Staff: moderation (approve or hide). Same rule as the Reviews page and deleteReview. */
async function setApproval(reviewId: string, approved: boolean): Promise<APIResponse<null>> {
    try {
        await requireStaff()
        const updated = await db
            .update(review)
            .set({ approved, updatedAt: new Date() })
            .where(eq(review.id, idSchema.parse(reviewId)))
            .returning({ id: review.id })
        if (updated.length === 0) return { success: false, message: "Review not found", error_code: "NOT_FOUND", timestamp: new Date() }
        await invalidateReviews()
        return { success: true, message: approved ? "Review approved" : "Review hidden", data: null, timestamp: new Date() }
    } catch (error) {
        return toErrorResponse(error, { message: "Couldn't update the review", code: "APPROVAL_ERROR" })
    }
}

/** Admin: publish a review. */
export async function approveReview(reviewId: string): Promise<APIResponse<null>> {
    return setApproval(reviewId, true)
}

/** Admin: hide a review. */
export async function rejectReview(reviewId: string): Promise<APIResponse<null>> {
    return setApproval(reviewId, false)
}

/** Public: average rating of approved reviews. */
export async function getAverageRating(): Promise<APIResponse<{ average: number; count: number }>> {
    try {
        const data = await cacheManager.wrap(
            "reviews:average_rating",
            async () => {
                const [row] = await db
                    .select({ count: count(review.id), average: avg(review.rating) })
                    .from(review)
                    .where(eq(review.approved, true))
                return { average: Number(row?.average ?? 0), count: Number(row?.count ?? 0) }
            },
            600,
            ["reviews_average"],
        )
        return { success: true, message: "Average rating", data, timestamp: new Date() }
    } catch (error) {
        return toErrorResponse(error, { message: "Couldn't load ratings", code: "CALC_ERROR" })
    }
}
