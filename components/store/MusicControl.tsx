"use client"

import { useEffect, useRef } from "react"
import { X } from "lucide-react"
import { useMusicStore } from "@/hooks/useZustand"
import { useHydrated } from "@/hooks/useHydrated"
import { cn } from "@/lib/utils"

const TRACK = "/audio/atelier-theme.mp3"
const VOLUME = 0.28
const FADE_MS = 600

const fadeTo = (audio: HTMLAudioElement, target: number, done?: () => void) => {
	const start = audio.volume
	const startedAt = performance.now()
	const step = (now: number) => {
		const t = Math.min(1, (now - startedAt) / FADE_MS)
		audio.volume = start + (target - start) * t
		if (t < 1) requestAnimationFrame(step)
		else done?.()
	}
	requestAnimationFrame(step)
}

/**
 * Ambient soundtrack pill (DESIGN.md §9). Off by default. The visitor can turn it on
 * or off, or close the control down to a dot; both choices persist.
 */
export const MusicControl = () => {
	const hydrated = useHydrated()
	const { enabled, dismissed, setEnabled, setDismissed } = useMusicStore()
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
		if (enabled && !document.hidden) {
			audio
				.play()
				.then(() => fadeTo(audio, VOLUME))
				.catch(() => setEnabled(false)) // autoplay blocked until the visitor interacts
		} else if (!audio.paused) {
			fadeTo(audio, 0, () => audio.pause())
		}
	}, [enabled, hydrated, setEnabled])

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

	if (!hydrated) return null

	if (dismissed) {
		return (
			<button
				type="button"
				onClick={() => setDismissed(false)}
				aria-label="Show sound control"
				className="fixed bottom-5 left-5 z-40 grid size-8 place-items-center rounded-full border border-border bg-background/80 backdrop-blur"
			>
				<span className={cn("size-1.5 rounded-full bg-foreground", enabled && "animate-pulse")} />
			</button>
		)
	}

	return (
		<div className="fixed bottom-5 left-5 z-40 flex items-center rounded-full border border-border bg-background/85 pl-1 backdrop-blur">
			<button
				type="button"
				onClick={() => setEnabled(!enabled)}
				aria-pressed={enabled}
				className="flex h-9 items-center gap-2.5 rounded-full px-3 font-mono text-[11px] uppercase tracking-[0.08em]"
			>
				<span aria-hidden className="flex h-3 items-end gap-[2px]">
					{[0, 1, 2, 3].map((bar) => (
						<span
							key={bar}
							className={cn(
								"w-[2px] origin-bottom bg-foreground transition-transform",
								enabled ? "animate-[eq_0.9s_ease-in-out_infinite]" : "scale-y-[0.3]",
							)}
							style={{ height: "100%", animationDelay: `${bar * 0.15}s` }}
						/>
					))}
				</span>
				{enabled ? "Sound on" : "Sound off"}
			</button>
			<button
				type="button"
				onClick={() => {
					setEnabled(false)
					setDismissed(true)
				}}
				aria-label="Close sound control"
				className="grid size-9 place-items-center rounded-full hover:opacity-60"
			>
				<X className="size-3" />
			</button>
		</div>
	)
}
