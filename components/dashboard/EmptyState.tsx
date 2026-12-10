import type { ReactNode } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

type EmptyStateAction = { label: string; onClick: () => void } | { label: string; href: string }

type EmptyStateProps = {
	title: string
	description: ReactNode
	action?: EmptyStateAction
}

const ACTION_CLASS = "mt-2 h-11 rounded-none px-6 font-mono text-[11px] uppercase tracking-[0.08em]"

/** One display line, one sentence, one action (DESIGN.md §5). */
export const EmptyState = ({ title, description, action }: EmptyStateProps) => (
	<div className="flex flex-col items-center justify-center gap-4 border-y border-border py-24 text-center md:py-32">
		<h2 className="display text-4xl md:text-5xl">{title}</h2>
		<p className="max-w-sm text-sm text-muted-foreground">{description}</p>
		{action &&
			("href" in action ? (
				<Button asChild variant="outline" className={ACTION_CLASS}>
					<Link href={action.href}>{action.label}</Link>
				</Button>
			) : (
				<Button variant="outline" onClick={action.onClick} className={ACTION_CLASS}>
					{action.label}
				</Button>
			))}
	</div>
)
