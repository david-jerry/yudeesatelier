"use client"

import { useEffect } from "react"
import type { ClientErrorReport } from "@/lib/validation/client-error"

/**
 * Send a crash caught by an error boundary to /api/client-errors (and on to Telegram).
 * Errors with a digest came from the server and were already reported there, so only
 * browser-side crashes are sent. sendBeacon survives the user leaving the page.
 */
export const useReportError = (error: Error & { digest?: string }, boundary: ClientErrorReport["boundary"]) => {
	useEffect(() => {
		if (error.digest) return
		const report: ClientErrorReport = {
			message: (error.message || "Unknown error").slice(0, 500),
			stack: error.stack?.slice(0, 4000),
			path: window.location.pathname.slice(0, 300),
			boundary,
		}
		const body = new Blob([JSON.stringify(report)], { type: "application/json" })
		navigator.sendBeacon?.("/api/client-errors", body)
	}, [error, boundary])
}
