/**
 * The only place that reads process.env. Secrets have no fallbacks: a missing secret
 * fails loudly at first use in production, and only throws lazily in development so
 * tooling (drizzle-kit, lint) can still import this file.
 */
const NODE_ENV = (process.env.NODE_ENV ?? "development") as "development" | "production" | "test"

const requiredSecret = (name: string): string => {
    const value = process.env[name]
    if (value && value.length > 0) return value
    if (NODE_ENV === "production" && typeof window === "undefined") {
        throw new Error(`[config] Missing required secret: ${name}`)
    }
    return ""
}

/** Not secret, but production must name it: a localhost fallback there fails silently. */
const requiredInProduction = (name: string, developmentDefault: string): string => {
    const value = process.env[name]
    if (value && value.length > 0) return value
    if (NODE_ENV === "production" && typeof window === "undefined") {
        throw new Error(`[config] Missing required setting: ${name}`)
    }
    return developmentDefault
}

/**
 * Paystack: production reads only the PAYSTACK_* names (live keys go there). Development
 * and tests may fall back to the older TEST_* names that hold sandbox keys.
 */
const paystackKey = (name: "PAYSTACK_SECRET_KEY" | "PAYSTACK_PUBLIC_KEY", legacyTestName: string): string =>
    NODE_ENV === "production" ? requiredSecret(name) : (process.env[name] || process.env[legacyTestName] || "")

const SITE_URL = "https://www.yudeesatelier.shop"

export const config = {
    TITLE: "Yudee's Atelier",
    NODE_ENV,

    // Security
    BETTER_AUTH_SECRET: requiredSecret("BETTER_AUTH_SECRET"),
    ENC_KEY_1: requiredSecret("ENC_KEY_1"),
    ENC_KEY_2: process.env.ENC_KEY_2 ?? "",

    // Application URLs and Emails
    TRUSTED_ORIGINS: process.env.TRUSTED_ORIGINS
        ? process.env.TRUSTED_ORIGINS.split(",").map((o) => o.trim()).filter(Boolean)
        : ["http://localhost:3000", "http://127.0.0.1:3000", "https://www.yudeesatelier.shop", "https://yudeesatelier.shop"],
    BASE_URL: process.env.NEXT_PUBLIC_BETTER_AUTH_BASE_URL || "http://localhost:3000",
    DOMAIN: process.env.DOMAIN || (NODE_ENV === "production" ? SITE_URL : "http://localhost:3000"),
    NEXT_PUBLIC_DOMAIN: process.env.DOMAIN || (NODE_ENV === "production" ? SITE_URL : "http://localhost:3000"),

    // Email (Resend). The FROM domain must be verified in Resend before mail is delivered.
    RESEND_API_KEY: requiredSecret("RESEND_API_KEY"),
    FROM_EMAIL: process.env.FROM_EMAIL || "Yudee's Atelier <orders@yudeesatelier.shop>",
    /** The studio inbox: receives new-order alerts and every customer reply. */
    ADMIN_EMAIL: process.env.ADMIN_EMAIL || "support@yudeesatelier.shop",

    // Database and Cache
    DATABASE_URL: requiredInProduction("DATABASE_URL", "postgresql://postgres:password@localhost:5432/yudees_atelier_ui"),
    /** "pg" | "neon". Defaults to neon only when the database host is on neon.tech. */
    DB_DRIVER: process.env.DB_DRIVER as "pg" | "neon" | undefined,
    REDIS_URL: requiredInProduction("REDIS_URL", "redis://localhost:6379"),

    // Customer contact: shown on the legal pages and used as reply-to on every email.
    SUPPORT_EMAIL: process.env.SUPPORT_EMAIL || "support@yudeesatelier.shop",

    // Third-Party Service Keys
    CLOUDINARY_NAME: process.env.NEXT_PUBLIC_CLOUDINARY_NAME,
    CLOUDINARY_API: process.env.NEXT_PUBLIC_CLOUDINARY_API,
    CLOUDINARY_SECRET: process.env.CLOUDINARY_SECRET,

    // Arcjet
    ARCJET_API_KEY: process.env.ARCJET_API_KEY,

    // Paystack
    PAYSTACK_SK: paystackKey("PAYSTACK_SECRET_KEY", "TEST_SECRET_KEY"),
    PAYSTACK_PK: paystackKey("PAYSTACK_PUBLIC_KEY", "TEST_PUBLIC_KEY"),
    /** Override only for tests (points at a local mock). */
    PAYSTACK_API_URL: process.env.PAYSTACK_API_URL || "https://api.paystack.co",

    // Error alerts (the Bytestream Telegram bot). Optional: unset means log only.
    TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN || undefined,
    TELEGRAM_CHAT_ID: process.env.TELEGRAM_CHAT_ID || undefined,
    /** Forum topic id, when the chat is a supergroup with topics. */
    TELEGRAM_THREAD_ID: process.env.TELEGRAM_THREAD_ID ? Number(process.env.TELEGRAM_THREAD_ID) : undefined,
    /** Shown in alerts so production and preview errors can be told apart. */
    DEPLOY_ENV: process.env.VERCEL_ENV || NODE_ENV,
    COMMIT_SHA: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7),
}
