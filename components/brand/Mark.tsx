import { cn } from "@/lib/utils"

type MarkProps = { className?: string; title?: string }

/** The Yudee's Atelier dress-form mark. Inherits colour from currentColor. */
export const Mark = ({ className, title }: MarkProps) => (
	<svg
		viewBox="0 0 64 64"
		fill="none"
		stroke="currentColor"
		strokeWidth="2.4"
		strokeLinecap="round"
		strokeLinejoin="round"
		className={cn("shrink-0", className)}
		role={title ? "img" : undefined}
		aria-hidden={title ? undefined : true}
	>
		{title ? <title>{title}</title> : null}
		<circle cx="32" cy="6.4" r="2.3" fill="currentColor" stroke="none"/>
		<path d="M32 8.7V12"/>
		<path d="M29.5 12H34.5C36 13.4 39 14 41.8 14.4C45.2 15 46.5 18 45.9 21.8C45.2 26 41.2 28.5 40.4 32C39.6 35.6 43.6 40 43 46.5H21C20.4 40 24.4 35.6 23.6 32C22.8 28.5 18.8 26 18.1 21.8C17.5 18 18.8 15 22.2 14.4C25 14 28 13.4 29.5 12Z"/>
		<path d="M32 46.5V57.2"/>
		<path d="M24.8 57.6H39.2"/>
		<path d="M10.5 37.2C18 40.2 28.5 39.6 36.6 35.6C43 32.4 48.4 28.2 53 23.4" strokeWidth="3.4"/>
		<path d="M53 23.4C50.6 30.6 44 37.4 33.4 40.4" strokeWidth="1.5"/>
	</svg>
)
