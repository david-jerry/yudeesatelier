import type { Metadata } from "next"
import Link from "next/link"
import { FadeIn, RevealText } from "@/components/store/Reveal"
import { JsonLd } from "@/components/seo/JsonLd"
import { Button } from "@/components/ui/button"
import { BRAND, upcomingEvents, type BrandEvent } from "@/content/brand"
import { formatNaira } from "@/lib/money"
import { breadcrumbJsonLd, eventJsonLd } from "@/lib/seo/json-ld"

export const metadata: Metadata = {
	title: "Events · Yudee's Atelier",
	description: "Shows, pop-ups, trunk shows and launches from Yudee's Atelier.",
	alternates: { canonical: "/events" },
}

// Re-evaluate daily so finished events drop off without a deploy.
export const revalidate = 86400

const dateFormat = new Intl.DateTimeFormat("en-NG", {
	weekday: "short",
	day: "numeric",
	month: "long",
	year: "numeric",
	hour: "numeric",
	minute: "2-digit",
	timeZone: "Africa/Lagos",
})

const where = (event: BrandEvent) =>
	event.mode === "online" ? "Online" : [event.venue?.name, event.venue?.city].filter(Boolean).join(", ") || "Venue to be announced"

const EventRow = ({ event }: { event: BrandEvent }) => (
	<li id={event.slug} className="grid gap-4 border-b border-border py-10 sm:grid-cols-12">
		<p className="label sm:col-span-3">{dateFormat.format(new Date(event.startDate))}</p>
		<div className="space-y-3 sm:col-span-6">
			<h2 className="font-heading text-2xl font-semibold">{event.name}</h2>
			<p className="text-sm leading-relaxed text-muted-foreground">{event.description}</p>
			<p className="label">
				{where(event)} · {event.priceNaira ? formatNaira(event.priceNaira * 100) : "Free entry"}
			</p>
		</div>
		{event.url ? (
			<div className="sm:col-span-3 sm:justify-self-end">
				<Button asChild variant="outline">
					<a href={event.url} target="_blank" rel="noreferrer">
						Details and RSVP
					</a>
				</Button>
			</div>
		) : null}
	</li>
)

export default function EventsPage() {
	const events = upcomingEvents()
	return (
		<>
			<JsonLd
				data={[
					breadcrumbJsonLd([
						{ name: "Home", path: "/" },
						{ name: "Events", path: "/events" },
					]),
					...events.map(eventJsonLd),
				]}
			/>
			<section className="surface-ink page-x flex min-h-[60svh] flex-col justify-end pt-32 pb-16">
				<p className="label">Events</p>
				<RevealText as="h1" immediate lines={["Come and", "see us"]} className="display mt-6 text-[clamp(64px,11vw,184px)]" />
			</section>

			<section className="page-x py-24 lg:py-32" aria-label="Upcoming events">
				{events.length > 0 ? (
					<ul className="border-t border-border">
						{events.map((event) => (
							<EventRow key={event.slug} event={event} />
						))}
					</ul>
				) : (
					<FadeIn className="max-w-xl space-y-6">
						<p className="font-heading text-2xl leading-snug md:text-3xl">No events are announced yet.</p>
						<p className="text-[15px] leading-relaxed text-muted-foreground">
							Shows, pop-ups and launches are announced here and on Instagram first.
						</p>
						<div className="flex flex-wrap gap-3">
							<Button asChild>
								<a href={BRAND.social.instagram} target="_blank" rel="noreferrer">
									Follow on Instagram
								</a>
							</Button>
							<Button asChild variant="outline">
								<Link href="/shop">Shop the collection</Link>
							</Button>
						</div>
					</FadeIn>
				)}
			</section>
		</>
	)
}
