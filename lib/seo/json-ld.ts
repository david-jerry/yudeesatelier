/**
 * schema.org builders. Every page's structured data comes from here so search engines
 * and AI assistants get one consistent description of the brand, its products and
 * events. Render the result with <JsonLd />.
 */
import { BRAND, SOCIAL_LINKS, type BrandEvent } from "@/content/brand"
import { toNairaString, type Kobo } from "@/lib/money"
import { absoluteUrl, productUrl, SITE_URL } from "@/lib/seo/site"
import { productSummary } from "@/lib/seo/text"
import type { ProductDetailDTO } from "@/types/store"

type Thing = Record<string, unknown>

const ORG_ID = `${SITE_URL}/#organization`
const SITE_ID = `${SITE_URL}/#website`

const offer = (price: Kobo, inStock: boolean, url: string): Thing => ({
	"@type": "Offer",
	url,
	price: toNairaString(price),
	priceCurrency: BRAND.currency,
	availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
	itemCondition: "https://schema.org/NewCondition",
	seller: { "@id": ORG_ID },
})

/** The brand as a clothing store: name, logo, socials, what it sells. */
export const organizationJsonLd = (): Thing => ({
	"@context": "https://schema.org",
	"@type": ["ClothingStore", "OnlineStore"],
	"@id": ORG_ID,
	name: BRAND.name,
	alternateName: BRAND.alternateName,
	description: BRAND.description,
	slogan: BRAND.tagline,
	url: SITE_URL,
	logo: absoluteUrl(BRAND.logo),
	image: absoluteUrl(BRAND.image),
	sameAs: SOCIAL_LINKS,
	currenciesAccepted: BRAND.currency,
	areaServed: { "@type": "Country", name: "Nigeria" },
	knowsAbout: BRAND.keywords,
	hasOfferCatalog: { "@type": "OfferCatalog", name: "Shop", url: absoluteUrl("/shop") },
})

/** The site, with a search action so assistants can query the shop. */
export const websiteJsonLd = (): Thing => ({
	"@context": "https://schema.org",
	"@type": "WebSite",
	"@id": SITE_ID,
	name: BRAND.name,
	url: SITE_URL,
	inLanguage: "en-NG",
	publisher: { "@id": ORG_ID },
	potentialAction: {
		"@type": "SearchAction",
		target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/shop?q={search_term_string}` },
		"query-input": "required name=search_term_string",
	},
})

export const breadcrumbJsonLd = (crumbs: { name: string; path: string }[]): Thing => ({
	"@context": "https://schema.org",
	"@type": "BreadcrumbList",
	itemListElement: crumbs.map((crumb, index) => ({
		"@type": "ListItem",
		position: index + 1,
		name: crumb.name,
		item: absoluteUrl(crumb.path),
	})),
})

/** One product with an offer per size (or one offer when it has no sizes). */
export const productJsonLd = (product: ProductDetailDTO): Thing => {
	const url = productUrl(product.slug)
	const inStock = product.stock > 0
	const prices = product.variants.length > 0 ? product.variants.map((v) => v.price) : [product.priceFrom]
	const low = Math.min(...prices)
	const high = Math.max(...prices)
	return {
		"@context": "https://schema.org",
		"@type": "Product",
		"@id": `${url}#product`,
		name: product.name,
		description: productSummary(product.name, product.description, 500),
		url,
		sku: product.id,
		image: product.images.map((image) => image.url),
		brand: { "@type": "Brand", name: BRAND.name },
		...(product.tag ? { category: product.tag.name } : {}),
		...(product.variants.length > 0 ? { size: product.variants.map((v) => v.size) } : {}),
		offers:
			low === high
				? offer(low, inStock, url)
				: {
						"@type": "AggregateOffer",
						url,
						lowPrice: toNairaString(low),
						highPrice: toNairaString(high),
						priceCurrency: BRAND.currency,
						offerCount: prices.length,
						availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
					},
	}
}

const ATTENDANCE = {
	offline: "https://schema.org/OfflineEventAttendanceMode",
	online: "https://schema.org/OnlineEventAttendanceMode",
	mixed: "https://schema.org/MixedEventAttendanceMode",
} as const

export const eventJsonLd = (event: BrandEvent): Thing => ({
	"@context": "https://schema.org",
	"@type": "Event",
	name: event.name,
	description: event.description,
	startDate: event.startDate,
	...(event.endDate ? { endDate: event.endDate } : {}),
	eventStatus: "https://schema.org/EventScheduled",
	eventAttendanceMode: ATTENDANCE[event.mode],
	location:
		event.mode === "online"
			? { "@type": "VirtualLocation", url: event.url ?? absoluteUrl("/events") }
			: {
					"@type": "Place",
					name: event.venue?.name ?? BRAND.name,
					address: event.venue
						? {
								"@type": "PostalAddress",
								streetAddress: event.venue.address,
								addressLocality: event.venue.city,
								addressCountry: event.venue.country,
							}
						: undefined,
				},
	image: absoluteUrl(event.image ?? BRAND.image),
	url: event.url ?? absoluteUrl(`/events#${event.slug}`),
	organizer: { "@id": ORG_ID, name: BRAND.name, url: SITE_URL },
	offers: {
		"@type": "Offer",
		price: String(event.priceNaira ?? 0),
		priceCurrency: BRAND.currency,
		availability: "https://schema.org/InStock",
		url: event.url ?? absoluteUrl("/events"),
	},
})

/** Questions and answers shown on a page, so assistants can quote them accurately. */
export const faqJsonLd = (items: { question: string; answer: string }[]): Thing => ({
	"@context": "https://schema.org",
	"@type": "FAQPage",
	mainEntity: items.map((item) => ({
		"@type": "Question",
		name: item.question,
		acceptedAnswer: { "@type": "Answer", text: item.answer },
	})),
})
