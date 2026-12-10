import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

type StatTileProps = {
	label: string
	value: ReactNode
	note?: ReactNode
	className?: string
}

/** Square stat tile: mono label, display-type figure, one line of context. */
export const StatTile = ({ label, value, note, className }: StatTileProps) => (
	<div className={cn("flex min-h-40 flex-col justify-between gap-6 bg-background p-6", className)}>
		<p className="label">{label}</p>
		<div className="space-y-2">
			<div className="display text-5xl tabular-nums break-words xl:text-6xl">{value}</div>
			{note && <div className="flex items-center gap-2 text-[13px] text-muted-foreground">{note}</div>}
		</div>
	</div>
)
