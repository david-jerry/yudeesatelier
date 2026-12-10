/**
 * Server-side HTML sanitiser for rich-text product descriptions (Quill output).
 * sanitize-html is pure JavaScript, so it runs in serverless functions without jsdom.
 */
import sanitizeHtml from "sanitize-html"

const OPTIONS: sanitizeHtml.IOptions = {
	allowedTags: ["p", "br", "strong", "b", "em", "i", "u", "s", "ul", "ol", "li", "h2", "h3", "h4", "blockquote", "a", "span"],
	allowedAttributes: {
		a: ["href", "target", "rel"],
		"*": ["class"],
	},
	// Only Quill's own classes (alignment, indent, list markers) survive.
	allowedClasses: { "*": ["ql-*"] },
	allowedSchemes: ["http", "https", "mailto", "tel"],
	transformTags: {
		a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer", target: "_blank" }),
	},
}

export const sanitizeRichText = (html: string): string => sanitizeHtml(html, OPTIONS)
