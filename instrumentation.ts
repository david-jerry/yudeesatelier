import type { Instrumentation } from "next"

// NEXT_RUNTIME is set by Next itself (not app config): the Telegram client uses Node APIs,
// so the edge runtime (proxy) skips it.
const isNode = () => process.env.NEXT_RUNTIME === "nodejs"

/** On boot: warn if production is about to take sandbox payments. */
export async function register() {
	if (!isNode()) return
	const { config } = await import("@/config")
	if (config.DEPLOY_ENV === "production" && config.PAYSTACK_SK.startsWith("sk_test_")) {
		const { sendAlert } = await import("@/lib/telegram")
		await sendAlert("critical", "Production is using a Paystack TEST key: customers cannot really pay", {
			fix: "Set PAYSTACK_SECRET_KEY / PAYSTACK_PUBLIC_KEY to the live keys in Vercel and redeploy",
		})
	}
}

/** Every uncaught server error (pages, route handlers, server actions, proxy) to Telegram. */
export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
	if (!isNode()) return
	const { sendAlert } = await import("@/lib/telegram")
	const digest = typeof error === "object" && error !== null && "digest" in error ? String(error.digest) : undefined
	await sendAlert("error", error instanceof Error ? error.message : String(error), {
		error,
		route: context.routePath,
		type: context.routeType,
		request: `${request.method} ${request.path}`,
		digest,
	})
}
