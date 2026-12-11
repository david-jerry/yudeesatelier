"use client"

import { useMemo } from "react"

const STORAGE_KEY = "ya-checkout-intents"

/**
 * One idempotency key per checkout intent (README: "How payments stay correct", §2).
 * The same bag always maps to the same key, across retries, double clicks and page
 * reloads in this tab; a changed bag gets a fresh key.
 */
export const useIdempotencyKey = (fingerprint: string) =>
	useMemo(() => {
		if (typeof window === "undefined") return ""
		let intents: Record<string, string> = {}
		try {
			intents = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "{}")
		} catch {
			intents = {}
		}
		if (!intents[fingerprint]) {
			intents = { [fingerprint]: crypto.randomUUID() } // keep only the current intent
			sessionStorage.setItem(STORAGE_KEY, JSON.stringify(intents))
		}
		return intents[fingerprint]
	}, [fingerprint])

export const clearIdempotencyKeys = () => sessionStorage.removeItem(STORAGE_KEY)
