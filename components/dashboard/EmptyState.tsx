import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"

type EmptyStateProps = {
	title: string
	description: ReactNode
	action?: { label: string; onClick: () => void }
}

/** One display line, one sentence, one action (DESIGN.md §5). */
export const EmptyState = ({ title, description, action }: EmptyStateProps) => (
	<div className="flex flex-col items-center justify-center gap-4 py-32 text-center">
		<h2 className="display text-4xl md:text-5xl">{title}</h2>
		<p className="max-w-sm text-sm text-muted-foreground">{description}</p>
		{action && (
			<Button
				variant="outline"
				onClick={action.onClick}
				className="mt-2 rounded-none font-mono text-[11px] uppercase tracking-[0.08em]"
			>
				{action.label}
			</Button>
		)}
	</div>
)
