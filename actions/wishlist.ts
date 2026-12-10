"use server"

import { and, desc, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import db from "@/db"
import { wishlist, type FullWishlistItem } from "@/db/models/wishlist"
import { cacheManager } from "@/lib/redis"
import { requireUser, toErrorResponse } from "@/lib/session"
import type { APIResponse } from "@/types/api"

const WISHLIST_TTL = 3600
const productIdSchema = z.string().min(1).max(64)
const tagFor = (userId: string) => `wishlist:${userId}`

/** The signed-in user's saved pieces, newest first. */
export async function getWishlist(): Promise<APIResponse<FullWishlistItem[]>> {
    try {
        const me = await requireUser()
        const data = await cacheManager.wrap(
            `wishlist_list:${me.id}`,
            async () =>
                (await db.query.wishlist.findMany({
                    where: eq(wishlist.userId, me.id),
                    with: { product: { with: { tag: true, images: true, sizeVariants: { with: { measurements: true } } } } },
                    orderBy: [desc(wishlist.createdAt)],
                    limit: 100,
                })) as FullWishlistItem[],
            WISHLIST_TTL,
            [tagFor(me.id)],
        )
        return { success: true, message: "Wishlist loaded", data, timestamp: new Date() }
    } catch (error) {
        return toErrorResponse(error, { message: "Couldn't load your wishlist", code: "FETCH_ERROR" })
    }
}

/** Just the saved product ids, for heart buttons across the store (cheap, cached). */
export async function getWishlistProductIds(): Promise<APIResponse<string[]>> {
    try {
        const me = await requireUser()
        const data = await cacheManager.wrap(
            `wishlist_ids:${me.id}`,
            async () =>
                (
                    await db.select({ productId: wishlist.productId }).from(wishlist).where(eq(wishlist.userId, me.id)).limit(500)
                ).map((r) => r.productId),
            WISHLIST_TTL,
            [tagFor(me.id)],
        )
        return { success: true, message: "Wishlist ids loaded", data, timestamp: new Date() }
    } catch (error) {
        return toErrorResponse(error, { message: "Couldn't load your wishlist", code: "FETCH_ERROR" })
    }
}

async function afterChange(userId: string) {
    await cacheManager.invalidateByTag(tagFor(userId))
    revalidatePath("/dashboard/wishlist")
}

/** Save a piece. Idempotent: the unique (user, product) index makes repeats a no-op. */
export async function addToWishlist(productId: string): Promise<APIResponse<undefined>> {
    try {
        const me = await requireUser()
        const id = productIdSchema.parse(productId)
        await db.insert(wishlist).values({ userId: me.id, productId: id }).onConflictDoNothing()
        await afterChange(me.id)
        return { success: true, message: "Saved to your wishlist", timestamp: new Date() }
    } catch (error) {
        return toErrorResponse(error, { message: "Couldn't save this piece", code: "WISHLIST_ADD_FAILED" })
    }
}

/** Remove a piece. Idempotent. */
export async function removeFromWishlist(productId: string): Promise<APIResponse<undefined>> {
    try {
        const me = await requireUser()
        const id = productIdSchema.parse(productId)
        await db.delete(wishlist).where(and(eq(wishlist.userId, me.id), eq(wishlist.productId, id)))
        await afterChange(me.id)
        return { success: true, message: "Removed from your wishlist", timestamp: new Date() }
    } catch (error) {
        return toErrorResponse(error, { message: "Couldn't remove this piece", code: "WISHLIST_REMOVE_FAILED" })
    }
}
