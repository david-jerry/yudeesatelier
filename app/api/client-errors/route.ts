import arcjet, { shield, slidingWindow } from "@arcjet/next"
import { config } from "@/config"
import { sendAlert } from "@/lib/telegram"
import { clientErrorSchema } from "@/lib/validation/client-error"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const MAX_BODY_BYTES = 8_000

// A few reports per visitor is plenty to see a crash; more is noise or abuse.
const aj = arcjet({
	key: config.ARCJET_API_KEY ?? "",
	characteristics: ["ip.src"],
	rules: [shield({ mode: "LIVE" }), slidingWindow({ mode: "LIVE", max: 5, interval: "10m" })],
})

/** Browser crash reports from the error boundaries, forwarded to the Telegram bot. */
export async function POST(request: Request) {
	const decision = await aj.protect(request)
	if (decision.isDenied()) return new Response(null, { status: 429 })

	const raw = await request.text()
	if (raw.length > MAX_BODY_BYTES) return new Response(null, { status: 413 })

	let parsed: unknown
	try {
		parsed = JSON.parse(raw)
	} catch {
		return new Response(null, { status: 400 })
	}
	const report = clientErrorSchema.safeParse(parsed)
	if (!report.success) return new Response(null, { status: 400 })

	const { message, stack, digest, path, boundary } = report.data
	await sendAlert("error", `Browser crash: ${message}`, {
		stack,
		page: path,
		boundary,
		digest,
		userAgent: request.headers.get("user-agent")?.slice(0, 200),
	})
	return new Response(null, { status: 204 })
}
