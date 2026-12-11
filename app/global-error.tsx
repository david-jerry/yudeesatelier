"use client"

import "./globals.css"
import { useReportError } from "@/hooks/useReportError"

/** Last-resort boundary: the root layout itself failed, so this renders its own document. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
	useReportError(error, "global")
	return (
		<html lang="en">
			<body className="page-x flex min-h-svh flex-col items-start justify-center gap-6 bg-background py-24 text-foreground">
				<p className="label">Something went wrong</p>
				<h1 className="display text-[clamp(56px,10vw,160px)]">Please try again</h1>
				<p className="max-w-[48ch] text-[15px] text-muted-foreground">
					The site hit an unexpected problem and our team has been told.
					{error.digest ? <span className="label mt-3 block">Reference {error.digest}</span> : null}
				</p>
				<button
					type="button"
					onClick={reset}
					className="h-13 bg-primary px-6 font-mono text-[12px] uppercase tracking-[0.12em] text-primary-foreground"
				>
					Try again
				</button>
			</body>
		</html>
	)
}
