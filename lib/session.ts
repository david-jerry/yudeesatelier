import { headers } from "next/headers"
import { auth, type AuthSession, type AuthUser } from "@/lib/auth"
import { CLogger } from "@/lib/logger"
import type { APIResponse } from "@/types/api"
import { ZodError } from "zod"

/** Thrown by the guards; `toErrorResponse` turns it into an APIResponse. */
export class AuthorizationError extends Error {
    constructor(
        public readonly code: "UNAUTHENTICATED" | "FORBIDDEN" | "BANNED",
        message: string,
    ) {
        super(message)
        this.name = "AuthorizationError"
    }
}

/** The current session, or null for guests. Always reads the request headers. */
export async function getSession(): Promise<AuthSession | null> {
    try {
        return await auth.api.getSession({ headers: await headers() })
    } catch (error) {
        CLogger.error("[session] lookup failed; treating as guest", { error })
        return null
    }
}

/** A signed-in, non-banned user. */
export async function requireUser(): Promise<AuthUser> {
    const session = await getSession()
    if (!session?.user) throw new AuthorizationError("UNAUTHENTICATED", "Please sign in to continue")
    if (session.user.isBanned) throw new AuthorizationError("BANNED", "This account is suspended")
    return session.user
}

/** Admin or staff. */
export async function requireStaff(): Promise<AuthUser> {
    const user = await requireUser()
    if (!user.isAdmin && !user.isStaff) throw new AuthorizationError("FORBIDDEN", "Staff access required")
    return user
}

/** Admin only (privilege changes). */
export async function requireAdmin(): Promise<AuthUser> {
    const user = await requireUser()
    if (!user.isAdmin) throw new AuthorizationError("FORBIDDEN", "Admin access required")
    return user
}

/** Map any thrown error to a failed APIResponse; auth errors keep their message. */
export function toErrorResponse<T = never>(
    error: unknown,
    fallback: { message: string; code: string },
): APIResponse<T> {
    if (error instanceof AuthorizationError) {
        return { success: false, message: error.message, error_code: error.code, timestamp: new Date() }
    }
    if (error instanceof ZodError) {
        return {
            success: false,
            message: error.issues[0]?.message ?? "Please check your input",
            error_code: "VALIDATION_ERROR",
            timestamp: new Date(),
        }
    }
    CLogger.error(`[action] ${fallback.code}`, { error })
    return { success: false, message: fallback.message, error_code: fallback.code, timestamp: new Date() }
}
