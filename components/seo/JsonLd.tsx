type JsonLdProps = { data: Record<string, unknown> | Record<string, unknown>[] }

/** Renders schema.org data. "<" is escaped so content can never close the script tag. */
export const JsonLd = ({ data }: JsonLdProps) => (
	<script
		type="application/ld+json"
		// biome-ignore lint/security/noDangerouslySetInnerHtml: serialised JSON with "<" escaped
		dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
	/>
)
