import Link from "next/link"
import { cn } from "@/lib/utils"
import { Mark } from "./Mark"
import { Wordmark } from "./Wordmark"

type LockupProps = { className?: string; href?: string | null }

/** Mark + wordmark. Links home unless href is null. */
export const Lockup = ({ className, href = "/" }: LockupProps) => {
	const body = (
		<span className={cn("inline-flex items-center gap-2.5", className)}>
			<Mark className="h-[1.9em] w-auto" />
			<Wordmark className="h-[0.78em] w-auto" />
		</span>
	)
	if (href === null) return body
	return (
		<Link href={href} aria-label="Yudee's Atelier, home" className="inline-flex focus-visible:outline-offset-4">
			{body}
		</Link>
	)
}
