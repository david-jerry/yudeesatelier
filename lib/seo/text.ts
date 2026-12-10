/** Plain-text helpers for metadata, structured data and llms.txt. */

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&nbsp;": " " }

/** Strips tags and collapses whitespace from rich-text HTML. */
export const toPlainText = (html: string | null | undefined): string =>
	(html ?? "")
		.replace(/<(br|\/p|\/li|\/h\d)\s*\/?>/gi, " ")
		.replace(/<[^>]*>/g, "")
		.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (entity) => ENTITIES[entity] ?? entity)
		.replace(/\s+/g, " ")
		.trim()

/** Cuts at a word boundary and adds an ellipsis when the text is longer than max. */
export const truncate = (text: string, max: number): string => {
	if (text.length <= max) return text
	const cut = text.slice(0, max - 1)
	const lastSpace = cut.lastIndexOf(" ")
	return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`
}

/** A product summary for meta descriptions and feeds. */
export const productSummary = (name: string, descriptionHtml: string | null | undefined, max = 160): string => {
	const text = toPlainText(descriptionHtml)
	return truncate(text || `${name}, cut to order and finished by hand at Yudee's Atelier.`, max)
}
