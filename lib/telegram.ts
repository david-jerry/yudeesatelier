/**
 * Error alerts to the Bytestream Telegram bot. Server-only. Same message layout as the
 * Bytestream logging package (street/investment/org/packages/logging): icon + service +
 * level, time, message, then error/stack, then the rest of the metadata.
 *
 * Delivery never throws: a broken alert must not break the request that raised it.
 */
import { inspect } from "node:util"
import { config } from "@/config"

if (typeof window !== "undefined") throw new Error("lib/telegram.ts is server-only")

/** Telegram rejects a sendMessage payload longer than this. */
const MAX_MESSAGE_LENGTH = 4096
const TIMEOUT_MS = 8_000
/** The same alert is sent at most once per window, per server instance. */
const REPEAT_WINDOW_MS = 5 * 60_000
const MAX_REMEMBERED = 200

export type AlertLevel = "critical" | "error" | "warn"

const ICON: Record<AlertLevel, string> = { critical: "🚨", error: "❌", warn: "⚠️" }

const SERVICE = "yudees-atelier"

export const telegramEnabled = () => Boolean(config.TELEGRAM_BOT_TOKEN && config.TELEGRAM_CHAT_ID)

const stringify = (value: unknown): string => {
	if (value instanceof Error) return `${value.name}: ${value.message}\n${value.stack ?? ""}`.trim()
	if (typeof value === "string") return value
	return inspect(value, { depth: 4, colors: false, breakLength: 120 })
}

const truncate = (text: string) => {
	if (text.length <= MAX_MESSAGE_LENGTH) return text
	const marker = "\n… truncated"
	return `${text.slice(0, MAX_MESSAGE_LENGTH - marker.length)}${marker}`
}

export const formatAlert = (level: AlertLevel, message: string, meta: Record<string, unknown> = {}, now = new Date()) => {
	const where = [config.DEPLOY_ENV, config.COMMIT_SHA].filter(Boolean).join(" @ ")
	const lines = [`${ICON[level]} ${SERVICE} ${level.toUpperCase()}${where ? ` (${where})` : ""}`, `time: ${now.toISOString()}`, `message: ${message}`]

	// `error` and `stack` carry the diagnosis, so they come before the rest.
	const { error, stack, ...rest } = meta
	if (error !== undefined) lines.push(`error: ${stringify(error)}`)
	else if (typeof stack === "string") lines.push(`stack: ${stack}`)

	const entries = Object.entries(rest).filter(([, value]) => value !== undefined)
	if (entries.length > 0) {
		lines.push("meta:")
		for (const [key, value] of entries) lines.push(`${key}: ${stringify(value)}`)
	}
	return truncate(lines.join("\n"))
}

// Per-instance repeat filter. Not a cache or a lock (those go through Redis): it only
// stops one failing loop from flooding the chat, and losing it on a cold start is fine.
const lastSent = new Map<string, number>()

const isRepeat = (key: string, now: number) => {
	const previous = lastSent.get(key)
	if (previous !== undefined && now - previous < REPEAT_WINDOW_MS) return true
	if (lastSent.size >= MAX_REMEMBERED) lastSent.delete(lastSent.keys().next().value as string)
	lastSent.set(key, now)
	return false
}

/** Send one alert. Resolves either way; failures go to stderr, never back to the caller. */
export const sendAlert = async (level: AlertLevel, message: string, meta: Record<string, unknown> = {}): Promise<void> => {
	if (!telegramEnabled()) return
	const errorText = meta.error instanceof Error ? meta.error.message : ""
	if (isRepeat(`${level}|${message}|${errorText}`, Date.now())) return

	try {
		const response = await fetch(`https://api.telegram.org/bot${config.TELEGRAM_BOT_TOKEN}/sendMessage`, {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({
				chat_id: config.TELEGRAM_CHAT_ID,
				text: formatAlert(level, message, meta),
				disable_web_page_preview: true,
				...(config.TELEGRAM_THREAD_ID ? { message_thread_id: config.TELEGRAM_THREAD_ID } : {}),
			}),
			signal: AbortSignal.timeout(TIMEOUT_MS),
			cache: "no-store",
		})
		if (!response.ok) {
			const body = await response.text().catch(() => "")
			process.stderr.write(`[telegram] alert rejected (${response.status}): ${body.slice(0, 300)}\n`)
		}
	} catch (error) {
		process.stderr.write(`[telegram] alert failed: ${stringify(error)}\n`)
	}
}
