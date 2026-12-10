/**
 * llms.txt (https://llmstxt.org): a plain-markdown summary of the brand, its pages,
 * products and events for AI assistants. The short file links out; the full file
 * inlines every product.
 */
import { BRAND, upcomingEvents, type BrandEvent } from "@/content/brand"
import type { CatalogItem } from "@/db/services/catalog"
import { formatNaira } from "@/lib/money"
import { absoluteUrl, productUrl, SITE_URL } from "@/lib/seo/site"

const PAGES = [
	{ path: "/shop", title: "Shop", note: "every piece, with filters by category, size and price" },
	{ path: "/about", title: "Our story", note: "who we are and how each piece is made" },
	{ path: "/events", title: "Events", note: "shows, pop-ups and launches" },
	{ path: "/terms", title: "Terms", note: "ordering, delivery and returns" },
	{ path: "/privacy", title: "Privacy", note: "how customer data is handled" },
] as const

const price = (item: CatalogItem) =>
	item.priceFrom === item.priceTo ? formatNaira(item.priceFrom) : `${formatNaira(item.priceFrom)} – ${formatNaira(item.priceTo)}`

const eventLine = (event: BrandEvent) => {
	const where = event.mode === "online" ? "online" : [event.venue?.name, event.venue?.city].filter(Boolean).join(", ")
	return `- [${event.name}](${event.url ?? absoluteUrl(`/events#${event.slug}`)}): ${event.startDate.slice(0, 10)}${where ? `, ${where}` : ""}. ${event.description}`
}

const header = () => [
	`# ${BRAND.name}`,
	"",
	`> ${BRAND.description}`,
	"",
	`- Website: ${SITE_URL}`,
	`- Currency: Nigerian naira (${BRAND.currency}); secure payment through Paystack`,
	`- Instagram: ${BRAND.social.instagram}`,
	"",
	"## Pages",
	"",
	...PAGES.map((page) => `- [${page.title}](${absoluteUrl(page.path)}): ${page.note}`),
	"",
	"## Events",
	"",
	...(upcomingEvents().length > 0
		? upcomingEvents().map(eventLine)
		: [`No upcoming events are announced yet. New dates appear at ${absoluteUrl("/events")} and on Instagram.`]),
	"",
]

export const buildLlmsTxt = (catalog: CatalogItem[]): string =>
	[
		...header(),
		"## Products",
		"",
		...(catalog.length > 0
			? catalog.map((item) => `- [${item.name}](${productUrl(item.slug)}): ${price(item)}${item.inStock ? "" : " (sold out)"}`)
			: ["The catalog is being updated."]),
		"",
		"## Optional",
		"",
		`- [Full product details](${absoluteUrl("/llms-full.txt")}): descriptions, sizes and prices for every piece`,
		`- [Sitemap](${absoluteUrl("/sitemap.xml")})`,
		"",
	].join("\n")

export const buildLlmsFullTxt = (catalog: CatalogItem[]): string =>
	[
		...header(),
		"## Products",
		"",
		...catalog.flatMap((item) => [
			`### ${item.name}`,
			"",
			`- URL: ${productUrl(item.slug)}`,
			`- Price: ${price(item)}`,
			...(item.category ? [`- Category: ${item.category}`] : []),
			...(item.sizes.length > 0 ? [`- Sizes: ${item.sizes.join(", ")}`] : []),
			`- Availability: ${item.inStock ? "in stock" : "sold out"}`,
			...(item.image ? [`- Image: ${item.image}`] : []),
			"",
			item.summary,
			"",
		]),
	].join("\n")
