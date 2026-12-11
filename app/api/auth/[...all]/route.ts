import { auth } from "@/lib/auth"; // path to your auth file
import { toNextJsHandler } from "better-auth/next-js";
import arcjet, {
    BotOptions,
    detectBot,
    EmailOptions,
    protectSignup,
    shield,
    slidingWindow,
    SlidingWindowRateLimitOptions,
} from "@arcjet/next"
import { findIp } from "@arcjet/ip"
import { config } from "@/config";
import { CLogger } from "@/lib/logger";

if (!config.ARCJET_API_KEY) throw new Error("ARCJET_API_KEY is missing")

// Only people sign in: no bot (search engine, monitor, script) has business on /api/auth.
const botSettings = {
    mode: "LIVE",
    allow: [],
} satisfies BotOptions
const restrictiveRateLimitSettings = {
    mode: "LIVE",
    max: 10,
    interval: "10m",
} satisfies SlidingWindowRateLimitOptions<[]>
const laxRateLimitSettings = {
    mode: "LIVE",
    max: 60,
    interval: "1m",
} satisfies SlidingWindowRateLimitOptions<[]>
// Refuse throwaway, malformed and undeliverable addresses. (An `allow` list would refuse
// every type not listed, including ordinary Gmail/Yahoo addresses, which Arcjet calls FREE.)
const emailSettings = {
    mode: "LIVE",
    deny: ["DISPOSABLE", "INVALID", "NO_MX_RECORDS"],
} satisfies EmailOptions

// Separate instances for different protection levels
const signupAj = arcjet({
    key: config.ARCJET_API_KEY!,
    characteristics: ["userIdOrIp"],
    rules: [
        shield({ mode: "LIVE" }),
        protectSignup({
            email: emailSettings,
            bots: botSettings,
            rateLimit: restrictiveRateLimitSettings,
        })
    ],
})

const restrictiveAj = arcjet({
    key: config.ARCJET_API_KEY!,
    characteristics: ["userIdOrIp"],
    rules: [
        shield({ mode: "LIVE" }),
        detectBot(botSettings),
        slidingWindow(restrictiveRateLimitSettings),
    ],
})

const laxAj = arcjet({
    key: config.ARCJET_API_KEY!,
    characteristics: ["userIdOrIp"],
    rules: [
        shield({ mode: "LIVE" }),
        detectBot(botSettings),
        slidingWindow(laxRateLimitSettings),
    ],
})

const authHandlers = toNextJsHandler(auth)
export const { GET } = authHandlers

export async function POST(request: Request) {
    const clonedRequest = request.clone()
    const decision = await checkArcjet(request)

    // Arcjet unreachable or misconfigured: let the request through (better-auth still
    // validates it) but make sure we hear about it.
    if (decision.isErrored()) {
        CLogger.error("[arcjet] protection check failed; request allowed", {
            path: new URL(request.url).pathname,
            reason: decision.reason.message,
        })
    }

    if (decision.isDenied()) {
        if (decision.reason.isRateLimit()) {
            return Response.json(
                { message: "Too many attempts. Please wait a few minutes and try again.", code: "RATE_LIMITED" },
                { status: 429, headers: { "Retry-After": "600" } },
            )
        } else if (decision.reason.isEmail()) {
            let message: string

            if (decision.reason.emailTypes.includes("INVALID")) {
                message = "Email address format is invalid."
            } else if (decision.reason.emailTypes.includes("DISPOSABLE")) {
                message = "Disposable email addresses are not allowed."
            } else if (decision.reason.emailTypes.includes("NO_MX_RECORDS")) {
                message = "Email domain is not valid."
            } else {
                message = "Invalid email."
            }

            return Response.json({ message, code: "INVALID_EMAIL" }, { status: 400 })
        } else if (decision.reason.isBot()) {
            return Response.json({ message: "Automated requests are not allowed.", code: "BOT_DETECTED" }, { status: 403 })
        } else {
            return Response.json({ message: "This request was blocked for security reasons.", code: "FORBIDDEN" }, { status: 403 })
        }
    }

    return authHandlers.POST(clonedRequest)
}

/** better-auth endpoints, grouped by how hard they are protected. */
const SIGN_UP_PATHS = ["/sign-up/email"]
const SENSITIVE_PATHS = ["/sign-in/email", "/forget-password", "/request-password-reset", "/reset-password", "/send-verification-email", "/change-password"]

const readEmail = async (request: Request): Promise<string | null> => {
    try {
        // Read from a clone so the auth handler still gets the body. Never log it: it holds passwords.
        const body: unknown = JSON.parse(await request.clone().text())
        if (body && typeof body === "object" && "email" in body && typeof body.email === "string") return body.email
    } catch {
        // not JSON: no email to check
    }
    return null
}

async function checkArcjet(request: Request) {
    const path = new URL(request.url).pathname.replace(/^\/api\/auth/, "")
    const session = await auth.api.getSession({ headers: request.headers })
    const userIdOrIp = (session?.user.id ?? findIp(request)) || "127.0.0.1"

    if (SIGN_UP_PATHS.some((p) => path.startsWith(p))) {
        const email = await readEmail(request)
        return email
            ? signupAj.protect(request, { email, userIdOrIp })
            : restrictiveAj.protect(request, { userIdOrIp })
    }
    if (SENSITIVE_PATHS.some((p) => path.startsWith(p))) {
        return restrictiveAj.protect(request, { userIdOrIp })
    }
    return laxAj.protect(request, { userIdOrIp })
}
