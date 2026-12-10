import type { ReactNode } from "react"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"

type ListHeaderProps = {
	title: string
	description: ReactNode
	/** Omit to hide the search box. */
	search?: {
		value: string
		onChange: (value: string) => void
		placeholder: string
	}
	/** Extra controls on the right, e.g. an "Add" button. */
	actions?: ReactNode
}

/** Title row for back-office list pages: display title, mono caption, optional search. */
export const ListHeader = ({ title, description, search, actions }: ListHeaderProps) => (
	<header className="flex flex-col justify-between gap-6 border-b border-border pb-8 md:flex-row md:items-end">
		<div className="space-y-3">
			<h1 className="display text-5xl md:text-6xl">{title}</h1>
			<p className="label">{description}</p>
		</div>

		{(search || actions) && (
			<div className="flex items-center gap-2">
				{search && (
					<div className="relative w-full md:w-64">
						<Search
							aria-hidden
							className="pointer-events-none absolute left-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
						/>
						<Input
							type="search"
							aria-label={search.placeholder}
							placeholder={search.placeholder}
							value={search.value}
							onChange={(e) => search.onChange(e.target.value)}
							className="rounded-none border-x-0 border-t-0 border-b border-border bg-transparent pl-6 shadow-none focus-visible:border-foreground focus-visible:ring-0"
						/>
					</div>
				)}
				{actions}
			</div>
		)}
	</header>
)
