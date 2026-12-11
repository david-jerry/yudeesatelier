"use client"

import { useRef } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { ArrowDown } from "lucide-react"
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap"
import { Button } from "@/components/ui/button"
import { RevealText } from "@/components/store/Reveal"
import { FormCallouts } from "./FormCallouts"

// Same dress form as the home hero; client-only and loaded after first paint.
const AtelierCanvas = dynamic(() => import("@/components/three/AtelierCanvas").then((m) => m.AtelierCanvas), {
	ssr: false,
	loading: () => null,
})

/** Half the home hero's turn: enough to move the ribbon without losing the whole form. */
const MAX_PROGRESS = 0.5

const FACTS = ["Made to order", "Cut and finished by hand", "Priced in naira, paid securely"] as const

/**
 * About hero (DESIGN.md §6): the whole dress form stands in its own column with a
 * tailor's measurements marked on it; the story reads beside it. Scrolling turns the
 * form and unwraps its ribbon, and the measurement lines fade as the body turns away.
 */
export const AboutHero = () => {
	const sectionRef = useRef<HTMLElement>(null)
	const progressRef = useRef(0)

	useGSAP(
		() => {
			if (prefersReducedMotion()) return
			gsap.from("[data-hero-fade]", { autoAlpha: 0, y: 24, duration: 0.8, stagger: 0.08, delay: 0.6, ease: "power3.out" })
			gsap.from("[data-callout]", { autoAlpha: 0, x: -16, duration: 0.8, stagger: 0.12, delay: 1.6, ease: "power3.out" })

			ScrollTrigger.create({
				trigger: sectionRef.current,
				start: "top top",
				end: "bottom top",
				scrub: 0.6,
				onUpdate: (self) => {
					progressRef.current = self.progress * MAX_PROGRESS
				},
			})
			gsap.to("[data-callouts]", {
				autoAlpha: 0,
				ease: "none",
				scrollTrigger: { trigger: sectionRef.current, start: "top top", end: "30% top", scrub: true },
			})
		},
		{ scope: sectionRef },
	)

	return (
		<section
			ref={sectionRef}
			aria-labelledby="about-title"
			className="surface-ink relative flex min-h-svh flex-col overflow-hidden pt-16 lg:h-svh lg:min-h-[760px]"
		>
			<div className="grid-12 page-x relative flex-1 lg:items-center">
				{/* Form column. The box height drives the canvas and the callouts (cqh). */}
				<div className="@container relative col-span-4 h-[52svh] min-h-[360px] sm:col-span-8 lg:order-2 lg:col-span-6 lg:col-start-7 lg:h-full lg:max-h-[calc(100svh-9rem)] lg:min-h-0">
					<AtelierCanvas progressRef={progressRef} framing="full" className="absolute inset-0" />
					<div data-callouts className="absolute inset-0">
						<FormCallouts />
					</div>
				</div>

				<div className="col-span-4 pb-12 sm:col-span-8 lg:order-1 lg:col-span-6 lg:pb-0">
					<p data-hero-fade className="label text-paper/60">
						The atelier
					</p>
					<RevealText
						as="h1"
						id="about-title"
						immediate
						delay={0.2}
						lines={["Clothes that", "begin with you"]}
						className="display mt-5 text-[clamp(60px,8.4vw,136px)]"
					/>
					<p data-hero-fade className="mt-7 max-w-[42ch] font-heading text-lg leading-snug text-paper/85 md:text-xl">
						A small studio that makes clothing to order. Every piece is drafted from your
						measurements, cut by hand and fitted on the form before it leaves us.
					</p>
					<div data-hero-fade className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
						<Button asChild size="cta">
							<Link href="/shop">Shop the collection</Link>
						</Button>
						<Link
							href="#ordering"
							className="label inline-flex items-center gap-2 text-paper/70 underline-offset-4 transition-colors hover:text-paper hover:underline"
						>
							<ArrowDown className="size-3" aria-hidden /> How ordering works
						</Link>
					</div>
				</div>
			</div>

			<ul
				data-hero-fade
				aria-label="At a glance"
				className="page-x hidden border-t border-paper/15 sm:grid sm:grid-cols-3"
			>
				{FACTS.map((fact, index) => (
					<li key={fact} className="label flex items-center gap-3 py-6 text-paper/70">
						<span className="text-primary">{String(index + 1).padStart(2, "0")}</span>
						{fact}
					</li>
				))}
			</ul>
		</section>
	)
}
