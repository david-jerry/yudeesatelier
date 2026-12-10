import type { ReactNode } from "react"
import { Label } from "@/components/ui/label"

type AuthFieldProps = {
	id: string
	label: string
	error?: string
	/** Optional element on the right of the label, e.g. a "Forgot?" link. */
	action?: ReactNode
	children: ReactNode
}

/** Label, control and validation message for one auth form field. */
export const AuthField = ({ id, label, error, action, children }: AuthFieldProps) => (
	<div className="space-y-2">
		<div className="flex items-end justify-between">
			<Label htmlFor={id} className="font-mono text-[11px] uppercase tracking-[0.08em] text-foreground/70">
				{label}
			</Label>
			{action}
		</div>
		{children}
		{error && (
			<p role="alert" className="label pt-1 text-destructive">
				{error}
			</p>
		)}
	</div>
)
