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
    DOMAIN: process.env.DOMAIN || "http://localhost:3000",
    NEXT_PUBLIC_DOMAIN: process.env.DOMAIN || "http://localhost:3000",

    // Email Configuration
    ADMIN_EMAIL: process.env.ADMIN_EMAIL || "jeremiahedavid@gmail.com",
    FROM_EMAIL: process.env.FROM_EMAIL || "Yudee's Atelier <jeremiahedavid@gmail.com>",
    GMAIL_USER: process.env.NODE_MAILER_GMAIL_APP_USERNAME,
    GMAIL_PASS: process.env.NODE_MAILER_GMAIL_APP_PASSWORD,

    // Database and Cache
    DATABASE_URL: process.env.DATABASE_URL || "postgresql://postgres:password@localhost:5432/yudees_atelier_ui",
    /** "pg" | "neon". Defaults to neon only when the database host is on neon.tech. */
    DB_DRIVER: process.env.DB_DRIVER as "pg" | "neon" | undefined,
    REDIS_URL: process.env.REDIS_URL || "redis://localhost:6379",

    // Company Information
    ADDRESS: process.env.ADDRESS || "123 Financial District, Suite 100",
    CITY: process.env.CITY || "San Francisco",
    STATE: process.env.STATE || "Texas",
    ZIP_CODE: process.env.ZIP_CODE || "20101",
    EMAIL_COMPLAINTS: process.env.SUPPORT_EMAIL || "complaints@yudeesatelier.com",
    PHONE_NUMBER: process.env.PHONE_NUMBER || "+1 (234) 384 7729",

    // Third-Party Service Keys
    CLOUDINARY_NAME: process.env.NEXT_PUBLIC_CLOUDINARY_NAME,
    CLOUDINARY_API: process.env.NEXT_PUBLIC_CLOUDINARY_API,
    CLOUDINARY_SECRET: process.env.CLOUDINARY_SECRET,

    // Arcjet
    ARCJET_API_KEY: process.env.ARCJET_API_KEY,

    // Paystack
    PAYSTACK_SK: process.env.TEST_SECRET_KEY ?? "",
    PAYSTACK_PK: process.env.TEST_PUBLIC_KEY ?? "",
    /** Override only for tests (points at a local mock). */
    PAYSTACK_API_URL: process.env.PAYSTACK_API_URL || "https://api.paystack.co",
}
