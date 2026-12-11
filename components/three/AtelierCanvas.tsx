"use client"

import { useEffect, useRef, useState, type RefObject } from "react"
import { Mark } from "@/components/brand/Mark"
import { prefersReducedMotion } from "@/lib/gsap"
import { cn } from "@/lib/utils"
import { createAtelierScene, webglAvailable, type AtelierFraming, type AtelierScene } from "./atelier-scene"

type AtelierCanvasProps = {
	/** Written by the hero's ScrollTrigger; read every frame. */
	progressRef: RefObject<number>
	className?: string
	/** How much of the form to show; see `AtelierFraming`. Defaults to the home hero's. */
	framing?: AtelierFraming
}

/** Mounts the three.js scene, pauses it off screen or in a hidden tab, disposes on unmount. */
export const AtelierCanvas = ({ progressRef, className, framing = "hero" }: AtelierCanvasProps) => {
	const canvasRef = useRef<HTMLCanvasElement>(null)
	const sceneRef = useRef<AtelierScene | null>(null)
	// Rendered client-only (dynamic import, ssr: false), so checking WebGL here is safe.
	const [fallback, setFallback] = useState(() => !webglAvailable())

	useEffect(() => {
		const canvas = canvasRef.current
		if (!canvas || fallback) return
		let scene: AtelierScene
		try {
			scene = createAtelierScene(canvas, { reducedMotion: prefersReducedMotion(), framing })
		} catch {
			// Context creation can still fail (blocklisted GPU); fall back on the next frame.
			const frame = requestAnimationFrame(() => setFallback(true))
			return () => cancelAnimationFrame(frame)
		}
		sceneRef.current = scene
		scene.resize()

		let visible = true
		const sync = () => (visible && !document.hidden ? scene.start() : scene.stop())

		const observer = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting
			sync()
		})
		observer.observe(canvas)
		const resizeObserver = new ResizeObserver(() => scene.resize())
		resizeObserver.observe(canvas)
		document.addEventListener("visibilitychange", sync)

		const onPointer = (event: PointerEvent) =>
			scene.setPointer((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1)
		window.addEventListener("pointermove", onPointer, { passive: true })

		// Feed scroll progress without re-rendering React.
		let raf = 0
		let lastProgress = -1
		const pump = () => {
			const p = progressRef.current ?? 0
			if (p !== lastProgress) {
				scene.setProgress(p)
				lastProgress = p
			}
			raf = requestAnimationFrame(pump)
		}
		raf = requestAnimationFrame(pump)
		sync()

		return () => {
			cancelAnimationFrame(raf)
			observer.disconnect()
			resizeObserver.disconnect()
			document.removeEventListener("visibilitychange", sync)
			window.removeEventListener("pointermove", onPointer)
			scene.dispose()
			sceneRef.current = null
		}
	}, [progressRef, fallback, framing])

	if (fallback) {
		return (
			<div className={cn("grid place-items-center", className)}>
				<Mark className="h-2/3 max-h-[480px] w-auto opacity-90" />
			</div>
		)
	}

	return <canvas ref={canvasRef} className={cn("block size-full", className)} aria-hidden />
}
