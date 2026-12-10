import type { Metadata } from "next"
import Link from "next/link"
import { Mark } from "@/components/brand/Mark"
import { Button } from "@/components/ui/button"
import { FadeIn, RevealText } from "@/components/store/Reveal"
import { ProcessSection } from "../_home/HomeSections"
import { JsonLd } from "@/components/seo/JsonLd"
import { FAQ } from "@/content/policies"
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/seo/json-ld"
import { AboutFaq, FindUs, OrderingFacts } from "./_components/AboutSections"

export const metadata: Metadata = {
	title: "The atelier · Yudee's Atelier",
	description:
		"Yudee's Atelier makes clothing to order: measured, cut and finished by hand. How ordering, sizing, payment and returns work.",
	alternates: { canonical: "/about" },
}

// Placeholder story copy: replace with the founder's own words before launch.
const PRINCIPLES = [
	{ title: "Made for one", body: "Every order starts from your measurements, not a size chart." },
	{ title: "Slow on purpose", body: "We make a small number of pieces at a time so each gets full attention." },
	{ title: "Built to last", body: "Good cloth, strong seams and hand finishing, so it can be worn for years." },
] as const

export default function AboutPage() {
	return (
		<>
			<JsonLd
				data={[
					breadcrumbJsonLd([
						{ name: "Home", path: "/" },
						{ name: "The atelier", path: "/about" },
					]),
					faqJsonLd(FAQ),
				]}
			/>
			<section className="surface-ink page-x flex min-h-svh flex-col justify-end pt-32 pb-16">
				<p className="label">The atelier</p>
				<RevealText
					as="h1"
					immediate
					lines={["Clothes that", "begin with you"]}
					className="display mt-6 max-w-[14ch] text-[clamp(64px,11vw,184px)]"
				/>
			</section>

			<section className="grid-12 page-x gap-y-12 py-24 lg:py-40">
				<div className="col-span-4 sm:col-span-8 lg:col-span-4">
					<Mark className="h-40 w-auto" title="Yudee's Atelier mark" />
				</div>
				<FadeIn className="col-span-4 space-y-6 sm:col-span-8 lg:col-span-6 lg:col-start-6">
					<p className="font-heading text-2xl leading-snug md:text-3xl">
						Yudee&apos;s Atelier is a small studio that makes clothing to order. The dress form in
						our mark is where every piece begins.
					</p>
					<p className="text-[15px] leading-relaxed text-muted-foreground">
						We draft each pattern from your measurements, cut it by hand and fit it before it
						leaves the studio. It takes longer than buying off the rack, and that is the point:
						you get something made for you, not for an average.
					</p>
				</FadeIn>
			</section>

			<section className="page-x pb-24 lg:pb-40" aria-label="What we believe">
				<ul className="grid gap-px border-y border-border bg-border sm:grid-cols-3">
					{PRINCIPLES.map((item) => (
						<li key={item.title} className="bg-background py-10 sm:px-8 sm:first:pl-0">
							<FadeIn>
								<h2 className="font-heading text-xl font-semibold">{item.title}</h2>
								<p className="mt-3 max-w-[32ch] text-sm leading-relaxed text-muted-foreground">{item.body}</p>
							</FadeIn>
						</li>
					))}
				</ul>
			</section>

			<ProcessSection />
			<OrderingFacts />
			<AboutFaq />
			<FindUs />

			<section className="surface-ink page-x flex flex-col items-start gap-8 py-24 lg:py-32">
				<RevealText lines={["Find your piece"]} className="display text-[clamp(56px,9vw,144px)]" />
				<Button asChild size="cta" className="bg-paper text-ink hover:bg-paper/85">
					<Link href="/shop">Shop the collection</Link>
				</Button>
			</section>
		</>
	)
}
