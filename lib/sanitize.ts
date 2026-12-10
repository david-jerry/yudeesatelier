/**
 * Server-side HTML sanitiser for rich-text product descriptions (Tiptap output, plus
 * descriptions saved by the earlier Quill editor).
 * sanitize-html is pure JavaScript, so it runs in serverless functions without jsdom.
 */
import sanitizeHtml from "sanitize-html"

const OPTIONS: sanitizeHtml.IOptions = {
	allowedTags: ["p", "br", "strong", "b", "em", "i", "u", "s", "ul", "ol", "li", "h2", "h3", "h4", "blockquote", "hr", "a", "span"],
	allowedAttributes: {
		a: ["href", "target", "rel"],
		"*": ["class", "style"],
	},
	// Legacy Quill classes (alignment, indent) only.
	allowedClasses: { "*": ["ql-*"] },
	// The editor's text sizes (12–32px) and alignment; any other style is dropped.
	allowedStyles: {
		span: { "font-size": [/^(1[2-9]|2\d|3[0-2])(\.\d+)?px$/] },
		p: { "text-align": [/^(left|center|right|justify)$/] },
		h2: { "text-align": [/^(left|center|right|justify)$/] },
		h3: { "text-align": [/^(left|center|right|justify)$/] },
		h4: { "text-align": [/^(left|center|right|justify)$/] },
	},
	allowedSchemes: ["http", "https", "mailto", "tel"],
	transformTags: {
		a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer", target: "_blank" }),
	},
}

export const sanitizeRichText = (html: string): string => sanitizeHtml(html, OPTIONS)
