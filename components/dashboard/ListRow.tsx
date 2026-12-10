import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

type ListRowProps = {
	children: ReactNode
	/** Makes the whole row a button, e.g. to open a detail dialog. */
	onClick?: () => void
	/** Accessible name when the row is a button. */
	label?: string
	className?: string
}

const ROW =
	"group flex w-full flex-col gap-4 border-b border-border px-1 py-5 text-left transition-colors md:flex-row md:items-center md:gap-8 md:px-4"

/** One hairline row in a back-office list. Wrap rows in `<ListRows>`. */
export const ListRow = ({ children, onClick, label, className }: ListRowProps) =>
	onClick ? (
		<button
			type="button"
			onClick={onClick}
			aria-label={label}
			className={cn(
				ROW,
				"cursor-pointer hover:bg-accent/50 focus-visible:bg-accent/50 focus-visible:outline-offset-[-2px]",
				className,
			)}
		>
			{children}
		</button>
	) : (
		<div className={cn(ROW, "hover:bg-accent/30", className)}>{children}</div>
	)

/** Container for `ListRow`s: a top rule so the list reads as one table. */
export const ListRows = ({ children }: { children: ReactNode }) => (
	<div className="border-t border-border">{children}</div>
)
