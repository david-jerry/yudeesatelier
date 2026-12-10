import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function StoreNotFound() {
	return (
		<div className="page-x flex min-h-[80svh] flex-col items-start justify-center gap-8 pt-28 pb-24">
			<p className="label">Error 404</p>
			<h1 className="display text-[clamp(80px,16vw,260px)]">Not here</h1>
			<p className="max-w-[44ch] text-[15px] text-muted-foreground">
				This page doesn&apos;t exist, or the piece has been taken off the rail.
			</p>
			<div className="flex flex-wrap gap-3">
				<Button asChild size="cta">
					<Link href="/shop">See the collection</Link>
				</Button>
				<Button asChild size="cta" variant="outline">
					<Link href="/">Back to home</Link>
				</Button>
			</div>
		</div>
	)
}
