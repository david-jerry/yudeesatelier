import Link from "next/link"
import { Lockup } from "@/components/brand/Lockup"
import { Button } from "@/components/ui/button"

export default function NotFound() {
	return (
		<main className="page-x flex min-h-svh flex-col justify-between py-8">
			<Lockup className="text-[17px]" />
			<div className="flex flex-col items-start gap-8">
				<p className="label">Error 404</p>
				<h1 className="display text-[clamp(80px,16vw,260px)]">Not here</h1>
				<p className="max-w-[44ch] text-[15px] text-muted-foreground">This page doesn&apos;t exist.</p>
				<div className="flex flex-wrap gap-3">
					<Button asChild size="cta">
						<Link href="/shop">See the collection</Link>
					</Button>
					<Button asChild size="cta" variant="outline">
						<Link href="/">Back to home</Link>
					</Button>
				</div>
			</div>
			<span />
		</main>
	)
}
