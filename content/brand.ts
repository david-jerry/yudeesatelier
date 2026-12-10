/**
 * Brand facts: the single source for structured data, llms.txt, the events page and
 * the footer. Edit here; every surface follows. Keep it factual: search engines and
 * AI assistants quote this text directly.
 */

export type BrandEvent = {
	/** URL-safe id, unique across events. */
	slug: string
	name: string
	description: string
	/** ISO 8601 with offset, e.g. "2027-03-14T16:00:00+01:00" (Lagos is UTC+1). */
	startDate: string
	endDate?: string
	/** "offline" = in person, "online" = streamed, "mixed" = both. */
	mode: "offline" | "online" | "mixed"
	venue?: { name: string; address: string; city: string; country: string }
	/** Ticket, RSVP or stream link. */
	url?: string
	/** Absolute or site-relative image URL. */
	image?: string
	/** Free entry when omitted; otherwise the ticket price in naira. */
	priceNaira?: number
}

export const BRAND = {
	name: "Yudee's Atelier",
	alternateName: "Yudees Atelier",
	tagline: "Clothing cut to order and finished by hand.",
	description:
		"Yudee's Atelier is a small clothing studio that makes pieces to order: each garment is measured, cut and finished by hand. Shop online with prices in Nigerian naira.",
	/** What the brand makes, for search engines and assistants. */
	keywords: [
		"made-to-order clothing",
		"handmade clothing",
		"tailored clothing",
		"Nigerian fashion brand",
		"atelier",
		"custom fit",
	],
	currency: "NGN",
	country: "NG",
	logo: "/brand/icon-512.png",
	image: "/brand/og.png",
	social: {
		instagram: "https://instagram.com/yudees_atelier",
	},
	/**
	 * Upcoming and past events (shows, pop-ups, trunk shows, launches). Add entries here;
	 * the events page, its structured data and llms.txt update on the next deploy.
	 */
	events: [] as BrandEvent[],
} as const

export const SOCIAL_LINKS = Object.values(BRAND.social)

/** Events that have not ended yet, soonest first. */
export const upcomingEvents = (now = new Date()): BrandEvent[] =>
	BRAND.events
		.filter((event) => new Date(event.endDate ?? event.startDate) >= now)
		.sort((a, b) => a.startDate.localeCompare(b.startDate))
