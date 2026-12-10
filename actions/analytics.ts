"use server"

import { and, desc, eq, sql } from "drizzle-orm"
import db from "@/db"
import { order, type Order, type OrderItem } from "@/db/models/order"
import { wishlist, type FullWishlistItem } from "@/db/models/wishlist"
import { cacheManager } from "@/lib/redis"
import { requireUser, toErrorResponse } from "@/lib/session"
import type { APIResponse } from "@/types/api"

export type DashboardAnalytics = {
    totalSpent: number
    recentOrders: (Order & { items: OrderItem[] })[]
    recentWishlist: FullWishlistItem[]
    isAdmin: boolean
}

/** The signed-in user's dashboard summary: paid spend, last 4 orders, last 3 saved pieces. */
export async function getDashboardAnalytics(): Promise<APIResponse<DashboardAnalytics>> {
    try {
        const me = await requireUser()
        const data = await cacheManager.wrap(
            `dashboard:analytics:${me.id}`,
            async () => {
                // Three independent queries, run together.
                const [[spent], recentOrders, recentWishlist] = await Promise.all([
                    db
                        .select({ total: sql<string>`coalesce(sum(${order.totalAmount}), 0)` })
                        .from(order)
                        .where(and(eq(order.userId, me.id), eq(order.isPaid, true))),
                    db.query.order.findMany({
                        where: eq(order.userId, me.id),
                        limit: 4,
                        orderBy: [desc(order.createdAt)],
                        with: { items: true },
                    }),
                    db.query.wishlist.findMany({
                        where: eq(wishlist.userId, me.id),
                        limit: 3,
                        orderBy: [desc(wishlist.createdAt)],
                        with: { product: { with: { tag: true, images: true, sizeVariants: { with: { measurements: true } } } } },
                    }),
                ])
                return {
                    totalSpent: Number(spent?.total ?? 0),
                    recentOrders,
                    recentWishlist: recentWishlist as FullWishlistItem[],
                    isAdmin: Boolean(me.isAdmin || me.isStaff),
                }
            },
            600,
            [`user_orders:${me.id}`, `wishlist:${me.id}`, "orders"],
        )
        return { success: true, message: "Dashboard loaded", data, timestamp: new Date() }
    } catch (error) {
        return toErrorResponse(error, { message: "Couldn't load your dashboard", code: "FETCH_ERROR" })
    }
}
