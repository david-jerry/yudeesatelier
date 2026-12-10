import type { ComponentProps } from "react"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/** Underlined, borderless input used on the auth pages. */
export const AuthInput = ({ className, ...props }: ComponentProps<typeof Input>) => (
	<Input
		className={cn(
			"rounded-none border-x-0 border-t-0 border-b border-border bg-transparent px-0 transition-colors placeholder:text-muted-foreground/50 focus-visible:border-foreground focus-visible:ring-0",
			className,
		)}
		{...props}
	/>
)
