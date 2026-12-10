import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import type { DashboardLink } from "@/components/dashboard/links"
import { SectionHeading } from "@/components/dashboard/SectionHeading"
import { cn } from "@/lib/utils"

type QuickLinksProps = { title: string; links: DashboardLink[] }

/** Numbered square tiles to the sections the user can open. */
export const QuickLinks = ({ title, links }: QuickLinksProps) => (
	<section className="space-y-6">
		<SectionHeading title={title} />
		<ul
			className={cn(
				"grid grid-cols-1 gap-px border border-border bg-border",
				// Match the column count to the tiles so no empty cell shows through the hairline grid.
				links.length % 3 === 0 ? "sm:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4",
			)}
		>
			{links.map((link, i) => (
				<li key={link.url} className="bg-background">
					<Link
						href={link.url}
						className="group flex h-full min-h-36 flex-col justify-between gap-6 p-6 transition-colors hover:bg-accent/50 focus-visible:bg-accent/50 focus-visible:outline-offset-[-2px]"
					>
						<div className="flex items-start justify-between">
							<span className="label tabular-nums">{String(i + 1).padStart(2, "0")}</span>
							<ArrowUpRight
								aria-hidden
								className="size-4 text-muted-foreground transition-colors group-hover:text-primary"
								strokeWidth={1.5}
							/>
						</div>
						<div className="space-y-1.5">
							<p className="font-heading text-lg font-semibold leading-tight">{link.title}</p>
						</div>
					</Link>
				</li>
			))}
		</ul>
	</section>
)
