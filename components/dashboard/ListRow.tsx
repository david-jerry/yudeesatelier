import type { ReactNode } from "react"
import Link from "next/link"
import { cn } from "@/lib/utils"

type ListRowProps = {
	children: ReactNode
	/** Makes the whole row a link, e.g. to the record's detail page. */
	href?: string
	/** Makes the whole row a button. Ignored when `href` is set. */
	onClick?: () => void
	/** Accessible name when the row is a link or button. */
	label?: string
	className?: string
}

const ROW =
	"group flex w-full flex-col gap-4 border-b border-border px-1 py-5 text-left transition-colors md:flex-row md:items-center md:gap-8 md:px-4"

const INTERACTIVE =
	"cursor-pointer hover:bg-accent/50 focus-visible:bg-accent/50 focus-visible:outline-offset-[-2px]"

/** One hairline row in a back-office list. Wrap rows in `<ListRows>`. */
export const ListRow = ({ children, href, onClick, label, className }: ListRowProps) => {
	if (href) {
		return (
			<Link href={href} aria-label={label} className={cn(ROW, INTERACTIVE, className)}>
				{children}
			</Link>
		)
	}
	if (onClick) {
		return (
			<button type="button" onClick={onClick} aria-label={label} className={cn(ROW, INTERACTIVE, className)}>
				{children}
			</button>
		)
	}
	return <div className={cn(ROW, "hover:bg-accent/30", className)}>{children}</div>
}

/** Container for `ListRow`s: a top rule so the list reads as one table. */
export const ListRows = ({ children }: { children: ReactNode }) => (
	<div className="border-t border-border">{children}</div>
)
