"use client"

import { useRef } from "react"
import dynamic from "next/dynamic"
import { prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap"
import { RevealText } from "@/components/store/Reveal"

// Same dress form as the home hero; client-only and loaded after first paint.
const AtelierCanvas = dynamic(() => import("@/components/three/AtelierCanvas").then((m) => m.AtelierCanvas), {
	ssr: false,
	loading: () => null,
})

const MAX_PROGRESS = 0.5

/**
 * About hero: the dress form stands beside the title, follows the pointer, and turns
 * and unwraps its ribbon as the visitor scrolls past (no pinning, so the story follows).
 */
export const AboutHero = () => {
	const sectionRef = useRef<HTMLElement>(null)
	const progressRef = useRef(0)

	useGSAP(
		() => {
			if (prefersReducedMotion()) return
			ScrollTrigger.create({
				trigger: sectionRef.current,
				start: "top top",
				end: "bottom top",
				scrub: 0.6,
				onUpdate: (self) => {
					// Half the home hero's turn: enough to show the ribbon move without zooming over the title.
					progressRef.current = self.progress * MAX_PROGRESS
				},
			})
		},
		{ scope: sectionRef },
	)

	return (
		<section
			ref={sectionRef}
			aria-label="The atelier"
			className="surface-ink relative flex min-h-svh flex-col justify-end overflow-hidden pt-32 pb-16"
		>
			{/* The canvas fills its box, so the box sets where the form stands. */}
			<div className="absolute inset-x-0 top-16 bottom-[38%] lg:top-16 lg:bottom-0 lg:left-[45%] lg:right-[3%]">
				<AtelierCanvas progressRef={progressRef} className="size-full" />
			</div>
			<div className="page-x pointer-events-none relative">
				<p className="label">The atelier</p>
				<RevealText
					as="h1"
					immediate
					lines={["Clothes that", "begin with you"]}
					className="display mt-6 max-w-[14ch] text-[clamp(64px,11vw,184px)]"
				/>
			</div>
		</section>
	)
}
