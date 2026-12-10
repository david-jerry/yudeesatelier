import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

type MetaProps = {
	label: string
	children: ReactNode
	className?: string
}

/** A mono label over a value: dates, totals, counts in rows and dialogs. */
export const Meta = ({ label, children, className }: MetaProps) => (
	<div className={cn("min-w-0 space-y-2", className)}>
		<p className="label">{label}</p>
		<div className="truncate font-mono text-[13px] tabular-nums text-foreground">{children}</div>
	</div>
)
