import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

type SectionHeadingProps = {
	title: string
	/** Optional control on the right, e.g. a "View all" link. */
	action?: ReactNode
	className?: string
}

/** Section title inside a dashboard page or dialog: heading face over a hairline rule. */
export const SectionHeading = ({ title, action, className }: SectionHeadingProps) => (
	<div className={cn("flex items-end justify-between gap-4 border-b border-border pb-3", className)}>
		<h2 className="font-heading text-lg font-semibold leading-tight">{title}</h2>
		{action}
	</div>
)
