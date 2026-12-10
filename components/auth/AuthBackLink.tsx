import Link from "next/link"
import { IconArrowLeft } from "@tabler/icons-react"

type AuthBackLinkProps = {
	href?: string
	children: string
}

/** Small "back" link under an auth form. */
export const AuthBackLink = ({ href = "/auth/login", children }: AuthBackLinkProps) => (
	<div className="flex justify-center pt-2">
		<Link
			href={href}
			className="label group flex items-center gap-2 transition-colors hover:text-foreground"
		>
			<IconArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" />
			{children}
		</Link>
	</div>
)
