import Link from "next/link"
import { ChevronLeft } from "lucide-react"
import { Button } from "@/components/ui/button"

type RestrictedAccessProps = {
	message?: string
}

/** Shown in place of a back-office page the current user may not open. */
export const RestrictedAccess = ({
	message = "This page is for administrators only.",
}: RestrictedAccessProps) => (
	<div className="container mx-auto flex flex-col items-center justify-center gap-4 px-6 py-40 text-center">
		<p className="label">Restricted access</p>
		<h2 className="display text-5xl">Not available</h2>
		<p className="max-w-xs text-sm text-muted-foreground">{message}</p>
		<Button
			variant="outline"
			asChild
			className="mt-4 rounded-none font-mono text-[11px] uppercase tracking-[0.08em]"
		>
			<Link href="/dashboard">
				<ChevronLeft className="mr-1 h-3 w-3" aria-hidden /> Back to dashboard
			</Link>
		</Button>
	</div>
)
