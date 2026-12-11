"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useReportError } from "@/hooks/useReportError"

export default function ErrorPage({
	error,
	reset,
}: {
	error: Error & { digest?: string }
	reset: () => void
}) {
	useReportError(error, "page")
	return (
		<main className="page-x flex min-h-svh flex-col items-start justify-center gap-8 py-24">
			<p className="label">Something went wrong</p>
			<h1 className="display text-[clamp(72px,14vw,220px)]">Please try again</h1>
			<p className="max-w-[48ch] text-[15px] text-muted-foreground">
				The page hit an unexpected problem. Trying again usually fixes it.
				{error.digest ? <span className="label mt-3 block">Reference {error.digest}</span> : null}
			</p>
			<div className="flex flex-wrap gap-3">
				<Button size="cta" onClick={reset}>
					Try again
				</Button>
				<Button asChild size="cta" variant="outline">
					<Link href="/">Back to home</Link>
				</Button>
			</div>
		</main>
	)
}
