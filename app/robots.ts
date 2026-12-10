import type { MetadataRoute } from "next"
import { absoluteUrl, SITE_URL } from "@/lib/seo/site"

/** Private areas: accounts, the back office, checkout and the API. */
const PRIVATE = ["/dashboard", "/auth", "/checkout", "/api"]

/**
 * Search and AI crawlers are welcome on the public pages, so assistants can find and
 * cite the products and brand details. Listing them by name makes the intent explicit.
 */
const AI_CRAWLERS = [
	"GPTBot",
	"OAI-SearchBot",
	"ChatGPT-User",
	"ClaudeBot",
	"Claude-SearchBot",
	"Claude-User",
	"PerplexityBot",
	"Perplexity-User",
	"Google-Extended",
	"Applebot-Extended",
	"Bingbot",
	"CCBot",
	"meta-externalagent",
	"DuckAssistBot",
]

export default function robots(): MetadataRoute.Robots {
	return {
		rules: [
			{ userAgent: "*", allow: "/", disallow: PRIVATE },
			{ userAgent: AI_CRAWLERS, allow: ["/", "/llms.txt", "/llms-full.txt"], disallow: PRIVATE },
		],
		sitemap: absoluteUrl("/sitemap.xml"),
		host: SITE_URL,
	}
}
