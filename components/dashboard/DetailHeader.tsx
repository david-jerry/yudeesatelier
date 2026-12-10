import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

type DetailHeaderProps = {
	/** Where the back link goes, e.g. `/dashboard/orders`. */
	backHref: string
	/** Back link text, e.g. "Orders". */
	backLabel: string
	title: ReactNode
	/** Small mono line above the title. */
	eyebrow?: ReactNode
	/** Controls on the right of the title, e.g. a status badge. */
	actions?: ReactNode
}

/** Top of a back-office detail or editor page: back link, display title, hairline rule. */
export const DetailHeader = ({ backHref, backLabel, title, eyebrow, actions }: DetailHeaderProps) => (
	<header className="space-y-4 border-b border-border pb-8">
		<Link href={backHref} className="label inline-flex items-center gap-2 hover:text-foreground">
			<ArrowLeft className="size-3.5" strokeWidth={1.5} aria-hidden />
			{backLabel}
		</Link>
		{eyebrow && <p className="label">{eyebrow}</p>}
		<div className="flex flex-wrap items-end justify-between gap-4">
			<h1 className="display min-w-0 break-words text-5xl md:text-6xl">{title}</h1>
			{actions}
		</div>
	</header>
)
