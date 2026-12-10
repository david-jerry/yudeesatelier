"use client"

import { useEffect, useRef } from "react"
import { useMusicStore } from "@/hooks/useZustand"
import { useHydrated } from "@/hooks/useHydrated"

const TRACK = "/audio/atelier-theme.mp3"
const VOLUME = 0.28
const FADE_MS = 400
/**
 * Events that count as a user activation, so play() is allowed inside them.
 * touchstart and scroll do NOT count; touchend, pointerup and click do.
 */
const UNLOCK_EVENTS = ["pointerdown", "pointerup", "mousedown", "touchend", "click", "keydown"] as const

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
 * <SoundToggle> in the header and the switch in the mobile menu. Music is on by default.
 * The track starts downloading as soon as the page is interactive so it plays at once.
 * Browsers block sound until the visitor interacts (unless they have allowed this site),
 * so if play() is refused we keep listening and start on the first tap, click or key
 * press that the browser accepts, instead of turning the setting off.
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
			audio.preload = "auto"
			audio.volume = 0
			audioRef.current = audio
			audio.load()
		}
		const audio = audioRef.current

		if (!enabled) {
			if (!audio.paused) fadeTo(audio, 0, () => audio.pause())
			return
		}

		let cancelled = false
		const start = () =>
			audio
				.play()
				.then(() => {
					if (cancelled) {
						audio.pause()
						return true
					}
					fadeTo(audio, VOLUME)
					return true
				})
				.catch(() => false)

		// Stay subscribed until a play() succeeds: an event the browser doesn't accept
		// (e.g. the start of a scroll) must not use up the only attempt.
		const removeUnlock = () =>
			UNLOCK_EVENTS.forEach((type) => window.removeEventListener(type, unlock, { capture: true }))
		const unlock = (event: Event) => {
			// A tap on the sound control itself is handled by the control (usually "off").
			if (event.target instanceof Element && event.target.closest("[data-sound-control]")) return
			if (document.hidden || !audio.paused) return removeUnlock()
			void start().then((playing) => {
				if (playing) removeUnlock()
			})
		}

		if (!document.hidden) {
			void start().then((playing) => {
				if (!playing && !cancelled)
					UNLOCK_EVENTS.forEach((type) => window.addEventListener(type, unlock, { capture: true, passive: true }))
			})
		}
		return () => {
			cancelled = true
			removeUnlock()
		}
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
