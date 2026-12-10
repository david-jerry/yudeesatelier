import type { FormEventHandler, ReactNode } from "react"
import { cn } from "@/lib/utils"
import { AuthAlert } from "./AuthAlert"
import { AuthHeading } from "./AuthHeading"

type AuthFormShellProps = {
	title: ReactNode
	description: ReactNode
	onSubmit: FormEventHandler<HTMLFormElement>
	/** Form-level error shown above the fields. */
	error?: string | null
	/** Rendered under the form, e.g. the terms note. */
	footer?: ReactNode
	className?: string
	children: ReactNode
}

/** Heading, error banner and form column for single-step auth pages. */
export const AuthFormShell = ({
	title,
	description,
	onSubmit,
	error = null,
	footer,
	className,
	children,
}: AuthFormShellProps) => (
	<div className={cn("mx-auto grid w-full max-w-100 gap-8", className)}>
		<AuthHeading title={title} description={description} />
		<form onSubmit={onSubmit} className="grid gap-6">
			<AuthAlert message={error} />
			{children}
		</form>
		{footer}
	</div>
)
