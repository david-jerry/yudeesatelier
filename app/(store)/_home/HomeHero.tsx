"use client"

import { useRef } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { ArrowDown } from "lucide-react"
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap"
import { RevealText } from "@/components/store/Reveal"

// three.js is client-only and heavy: keep it out of the server bundle and the first paint.
const AtelierCanvas = dynamic(() => import("@/components/three/AtelierCanvas").then((m) => m.AtelierCanvas), {
	ssr: false,
	loading: () => null,
})

/** Pinned for one screen; scrolling turns the dress form and unwraps the ribbon (DESIGN.md §6, §8). */
export const HomeHero = () => {
	const sectionRef = useRef<HTMLElement>(null)
	const progressRef = useRef(0)

	useGSAP(
		() => {
			if (prefersReducedMotion()) return
			const tl = gsap.timeline({
				scrollTrigger: {
					trigger: sectionRef.current,
					start: "top top",
					end: "+=100%",
					pin: true,
					scrub: 0.6,
					onUpdate: (self) => {
						progressRef.current = self.progress
					},
				},
			})
			tl.to("[data-hero-copy]", { yPercent: -18, autoAlpha: 0, ease: "none" }, 0)
			tl.fromTo("[data-hero-caption]", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, ease: "none" }, 0.45)
		},
		{ scope: sectionRef },
	)

	return (
		<section ref={sectionRef} className="surface-ink relative h-svh min-h-[640px] overflow-hidden" aria-label="Introduction">
			<AtelierCanvas progressRef={progressRef} className="absolute inset-0" />

			<div data-hero-copy className="page-x pointer-events-none relative flex h-full flex-col justify-end pb-14">
				<p className="label mb-5 text-paper/70">Atelier collection · Made to order</p>
				<RevealText
					as="h1"
					immediate
					delay={0.3}
					lines={["Cut to order,", "finished by hand"]}
					className="display max-w-[12ch] text-[clamp(64px,11vw,184px)]"
				/>
				<div className="pointer-events-auto mt-8 flex flex-wrap items-center gap-6">
					<Link
						href="/shop"
						className="inline-flex h-13 items-center bg-paper px-7 font-mono text-[12px] uppercase tracking-[0.12em] text-ink transition-opacity hover:opacity-85"
					>
						Shop the collection
					</Link>
					<span className="label flex items-center gap-2 text-paper/60">
						<ArrowDown className="size-3" /> Scroll
					</span>
				</div>
			</div>

			<div
				data-hero-caption
				className="page-x pointer-events-none invisible absolute inset-x-0 bottom-14 flex justify-end"
			>
				<p className="max-w-[30ch] text-right font-heading text-2xl leading-snug text-paper md:text-3xl">
					Every piece starts on the form. Measured, pinned, and cut for one person.
				</p>
			</div>
		</section>
	)
}
