import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { FadeIn } from "@/components/store/Reveal"
import { SectionHeading } from "@/components/store/SectionHeading"
import { BRAND } from "@/content/brand"
import { FAQ } from "@/content/policies"

const ORDERING_FACTS = [
	{
		label: "Made to order",
		body: "Nothing waits on a rail. Your piece is cut and finished by hand after you order it.",
	},
	{
		label: "Sized with care",
		body: "Every size lists its measurements, so you can check the fit before you buy.",
	},
	{
		label: "Paid securely",
		body: "Prices are in naira and payment goes through Paystack. We never see your card details.",
	},
	{
		label: "Made right",
		body: "If a piece arrives with a fault in how it was made, we remake it or give you store credit.",
	},
] as const

/** Four facts every first-time customer asks about, linking to the full terms. */
export const OrderingFacts = () => (
	<section className="page-x py-24 lg:py-40" aria-labelledby="ordering">
		<SectionHeading id="ordering" eyebrow="Ordering with us" title="What to expect" />
		<ul className="mt-14 grid gap-px border-y border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
			{ORDERING_FACTS.map((fact, index) => (
				<li key={fact.label} className="bg-background py-10 sm:px-8 lg:first:pl-0">
					<FadeIn>
						<span className="label">{String(index + 1).padStart(2, "0")}</span>
						<h3 className="font-heading mt-4 text-xl font-semibold">{fact.label}</h3>
						<p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-muted-foreground">{fact.body}</p>
					</FadeIn>
				</li>
			))}
		</ul>
		<p className="mt-8 text-sm text-muted-foreground">
			The full details are in our{" "}
			<Link href="/terms" className="text-foreground underline underline-offset-4">
				terms
			</Link>{" "}
			and{" "}
			<Link href="/privacy" className="text-foreground underline underline-offset-4">
				privacy notice
			</Link>
			.
		</p>
	</section>
)

export const AboutFaq = () => (
	<section className="grid-12 page-x gap-y-10 border-t border-border py-24 lg:py-40" aria-labelledby="faq">
		<div className="col-span-4 sm:col-span-8 lg:col-span-4">
			<SectionHeading id="faq" eyebrow="Questions" title="Good to know" />
		</div>
		<Accordion type="single" collapsible className="col-span-4 border-t border-border sm:col-span-8 lg:col-span-7 lg:col-start-6">
			{FAQ.map((item) => (
				<AccordionItem key={item.question} value={item.question} className="border-border">
					<AccordionTrigger className="py-5 text-left text-base font-medium hover:no-underline">{item.question}</AccordionTrigger>
					<AccordionContent className="max-w-[60ch] pb-6 text-[15px] leading-relaxed text-muted-foreground">
						{item.answer}
					</AccordionContent>
				</AccordionItem>
			))}
		</Accordion>
	</section>
)

const FIND_US = [
	{ href: BRAND.social.instagram, label: "Instagram", note: "New pieces, fittings and studio days", external: true },
	{ href: "/events", label: "Events", note: "Shows, pop-ups and launches", external: false },
	{ href: "/shop", label: "The collection", note: "Every piece, ready to order", external: false },
] as const

export const FindUs = () => (
	<section className="page-x pb-24 lg:pb-40" aria-labelledby="find-us">
		<SectionHeading id="find-us" eyebrow="Follow along" title="Find us" />
		<ul className="mt-12 border-t border-border">
			{FIND_US.map((item) => (
				<li key={item.label} className="border-b border-border">
					<Link
						href={item.href}
						{...(item.external ? { target: "_blank", rel: "noreferrer" } : {})}
						className="group flex items-center justify-between gap-6 py-6"
					>
						<span className="display text-[clamp(40px,6vw,88px)] transition-opacity group-hover:opacity-60">{item.label}</span>
						<span className="flex items-center gap-3 text-right text-sm text-muted-foreground">
							<span className="hidden sm:inline">{item.note}</span>
							<ArrowUpRight className="size-5 shrink-0 text-foreground" strokeWidth={1.5} aria-hidden />
						</span>
					</Link>
				</li>
			))}
		</ul>
	</section>
)
