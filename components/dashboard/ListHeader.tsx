import type { ReactNode } from "react"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"

type ListHeaderProps = {
	title: string
	description?: ReactNode
	/** Small mono line above the title, e.g. "Studio" or "Your account". */
	eyebrow?: string
	/** Omit to hide the search box. */
	search?: {
		value: string
		onChange: (value: string) => void
		placeholder: string
	}
	/** Extra controls on the right, e.g. an "Add" button. */
	actions?: ReactNode
}

/** Title row for back-office pages: eyebrow, display title, mono caption, optional search. */
export const ListHeader = ({ title, description, eyebrow, search, actions }: ListHeaderProps) => (
	<header className="flex flex-col justify-between gap-6 border-b border-border pb-8 md:flex-row md:items-end">
		<div className="space-y-3">
			{eyebrow && <p className="label">{eyebrow}</p>}
			<h1 className="display text-5xl md:text-6xl">{title}</h1>
			{description && <p className="label">{description}</p>}
		</div>

		{(search || actions) && (
			<div className="flex w-full items-center gap-3 md:w-auto">
				{search && (
					<div className="relative w-full md:w-64">
						<Search
							aria-hidden
							className="pointer-events-none absolute left-0 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
							strokeWidth={1.5}
						/>
						<Input
							type="search"
							aria-label={search.placeholder}
							placeholder={search.placeholder}
							value={search.value}
							onChange={(e) => search.onChange(e.target.value)}
							className="h-10 rounded-none border-x-0 border-t-0 border-b border-input bg-transparent pl-6 font-mono text-[12px] tracking-[0.02em] shadow-none placeholder:uppercase placeholder:tracking-[0.08em] focus-visible:border-primary focus-visible:ring-0 dark:bg-transparent"
						/>
					</div>
				)}
				{actions}
			</div>
		)}
	</header>
)
