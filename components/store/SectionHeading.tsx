import Link from "next/link"
import { RevealText } from "./Reveal"

type SectionHeadingProps = {
	id?: string
	eyebrow: string
	title: string
	href?: string
	linkLabel?: string
}

export const SectionHeading = ({ id, eyebrow, title, href, linkLabel }: SectionHeadingProps) => (
	<div className="flex items-end justify-between gap-6 border-b border-border pb-6">
		<div>
			<p className="label">{eyebrow}</p>
			<RevealText as="h2" id={id} lines={[title]} className="display mt-4 text-[clamp(48px,7vw,112px)]" />
		</div>
		{href && linkLabel ? (
			<Link href={href} className="label shrink-0 text-foreground underline-offset-4 hover:underline">
				{linkLabel}
			</Link>
		) : null}
	</div>
)
