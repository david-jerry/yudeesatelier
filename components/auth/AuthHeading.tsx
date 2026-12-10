import type { ReactNode } from "react"
import Logo from "@/components/common/Logo"

type AuthHeadingProps = {
	title: ReactNode
	description: ReactNode
}

/** Lockup, title and one line of copy at the top of every auth form. */
export const AuthHeading = ({ title, description }: AuthHeadingProps) => (
	<div className="flex flex-col items-center gap-4 text-center">
		<Logo />
		<div className="space-y-2">
			<h1 className="font-heading text-2xl font-medium tracking-tight text-foreground">
				{title}
			</h1>
			<p className="px-4 text-sm text-muted-foreground">{description}</p>
		</div>
	</div>
)
