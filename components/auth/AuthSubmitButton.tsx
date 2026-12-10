import type { ComponentProps } from "react"
import { IconLoader2 } from "@tabler/icons-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type AuthSubmitButtonProps = ComponentProps<typeof Button> & {
	isPending: boolean
}

/** Full-width primary auth button that swaps its label for a spinner while pending. */
export const AuthSubmitButton = ({
	isPending,
	disabled,
	className,
	children,
	type = "submit",
	...props
}: AuthSubmitButtonProps) => (
	<Button
		type={type}
		disabled={disabled ?? isPending}
		className={cn("h-12 w-full rounded-none font-mono text-[11px] uppercase tracking-[0.08em]", className)}
		{...props}
	>
		{isPending ? <IconLoader2 className="animate-spin" size={18} aria-label="Loading" /> : children}
	</Button>
)
