import { z } from "zod"

/** A database row id (cuid / uuid / nanoid) passed to a back-office detail action. */
export const recordIdSchema = z.string().trim().min(1).max(64)

/** A public order number such as `ORD-…`. */
export const orderNumberSchema = z.string().trim().min(1).max(40)
