"use client"

import { useEffect, useRef } from "react"
import { useMusicStore } from "@/hooks/useZustand"
import { useHydrated } from "@/hooks/useHydrated"

const TRACK = "/audio/atelier-theme.mp3"
const VOLUME = 0.28
const FADE_MS = 600
const UNLOCK_EVENTS = ["pointerdown", "keydown", "touchstart"] as const

// One fade per element: a new fade cancels the previous one so they never fight.
const fades = new WeakMap<HTMLAudioElement, number>()

const fadeTo = (audio: HTMLAudioElement, target: number, done?: () => void) => {
	const token = (fades.get(audio) ?? 0) + 1
	fades.set(audio, token)
	const start = audio.volume
	const startedAt = performance.now()
	const step = (now: number) => {
		if (fades.get(audio) !== token) return
		const t = Math.min(1, (now - startedAt) / FADE_MS)
		audio.volume = Math.min(1, Math.max(0, start + (target - start) * t))
		if (t < 1) requestAnimationFrame(step)
		else done?.()
	}
	requestAnimationFrame(step)
}

/**
 * Owns the ambient soundtrack (DESIGN.md §9). Renders nothing: the on/off control is
 * <SoundToggle> in the header and the switch in the mobile menu. Music is on by default;
 * browsers block sound until the visitor interacts, so if play() is refused we start on
 * the first tap, click or key press instead of turning the setting off.
 */
export const MusicControl = () => {
	const hydrated = useHydrated()
	const enabled = useMusicStore((state) => state.enabled)
	const audioRef = useRef<HTMLAudioElement | null>(null)

	useEffect(() => {
		if (!hydrated) return
		if (!audioRef.current) {
			const audio = new Audio(TRACK)
			audio.loop = true
			audio.preload = "none"
			audio.volume = 0
			audioRef.current = audio
		}
		const audio = audioRef.current

		if (!enabled) {
			if (!audio.paused) fadeTo(audio, 0, () => audio.pause())
			return
		}

		const start = () =>
			audio
				.play()
				.then(() => {
					fadeTo(audio, VOLUME)
					return true
				})
				.catch(() => false)

		const unlock = () => {
			removeUnlock()
			if (!document.hidden) void start()
		}
		const removeUnlock = () => UNLOCK_EVENTS.forEach((type) => window.removeEventListener(type, unlock))

		if (!document.hidden) {
			void start().then((playing) => {
				if (!playing) UNLOCK_EVENTS.forEach((type) => window.addEventListener(type, unlock, { once: true, passive: true }))
			})
		}
		return removeUnlock
	}, [enabled, hydrated])

	// Pause while the tab is hidden; resume when it returns.
	useEffect(() => {
		const onVisibility = () => {
			const audio = audioRef.current
			if (!audio || !enabled) return
			if (document.hidden) audio.pause()
			else audio.play().catch(() => undefined)
		}
		document.addEventListener("visibilitychange", onVisibility)
		return () => document.removeEventListener("visibilitychange", onVisibility)
	}, [enabled])

	useEffect(() => () => audioRef.current?.pause(), [])

	return null
}
