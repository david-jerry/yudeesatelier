"use client"

import { useRef, type ElementType, type ReactNode } from "react"
import { cn } from "@/lib/utils"
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap"

type RevealTextProps = {
	lines: string[]
	id?: string
	as?: ElementType
	className?: string
	delay?: number
	/** Play on mount instead of when scrolled into view. */
	immediate?: boolean
}

/** Display text whose lines slide up out of a clipped mask (DESIGN.md §7). */
export const RevealText = ({ lines, id, as: Tag = "h2", className, delay = 0, immediate }: RevealTextProps) => {
	const ref = useRef<HTMLElement>(null)

	useGSAP(
		() => {
			if (prefersReducedMotion()) return
			const targets = ref.current?.querySelectorAll(".reveal-line > span")
			if (!targets?.length) return
			gsap.from(targets, {
				yPercent: 110,
				duration: 0.9,
				stagger: 0.06,
				delay,
				scrollTrigger: immediate ? undefined : { trigger: ref.current, start: "top 85%", once: true },
			})
		},
		{ scope: ref },
	)

	return (
		<Tag ref={ref} id={id} className={className} aria-label={lines.join(" ")}>
			{lines.map((line) => (
				<span key={line} className="reveal-line" aria-hidden>
					<span>{line}</span>
				</span>
			))}
		</Tag>
	)
}

type FadeInProps = { children: ReactNode; className?: string; y?: number; as?: ElementType }

/** Fades and lifts its children in once they scroll into view. */
export const FadeIn = ({ children, className, y = 24, as: Tag = "div" }: FadeInProps) => {
	const ref = useRef<HTMLElement>(null)
	useGSAP(
		() => {
			if (prefersReducedMotion() || !ref.current) return
			gsap.from(ref.current, {
				autoAlpha: 0,
				y,
				scrollTrigger: { trigger: ref.current, start: "top 88%", once: true },
			})
		},
		{ scope: ref },
	)
	return (
		<Tag ref={ref} className={cn(className)}>
			{children}
		</Tag>
	)
}

/** Image wrapper that settles from 1.08 → 1 scale while scrolling through view. */
export const ScrollZoom = ({ children, className }: { children: ReactNode; className?: string }) => {
	const ref = useRef<HTMLDivElement>(null)
	useGSAP(
		() => {
			if (prefersReducedMotion() || !ref.current) return
			gsap.fromTo(
				ref.current.firstElementChild,
				{ scale: 1.08 },
				{
					scale: 1,
					ease: "none",
					scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true },
				},
			)
		},
		{ scope: ref },
	)
	return (
		<div ref={ref} className={cn("overflow-hidden", className)}>
			{children}
		</div>
	)
}
