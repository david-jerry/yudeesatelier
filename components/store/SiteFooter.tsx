import Link from "next/link"
import { Mark } from "@/components/brand/Mark"
import { Wordmark } from "@/components/brand/Wordmark"
import { BRAND } from "@/content/brand"

const INSTAGRAM = BRAND.social.instagram

const COLUMNS = [
	{
		title: "Shop",
		links: [
			{ href: "/shop", label: "All pieces" },
			{ href: "/shop?sort=new", label: "New in" },
			{ href: "/dashboard/wishlist", label: "Saved" },
		],
	},
	{
		title: "Atelier",
		links: [
			{ href: "/about", label: "Our story" },
			{ href: "/events", label: "Events" },
			{ href: INSTAGRAM, label: "Instagram" },
		],
	},
	{
		title: "Help",
		links: [
			{ href: "/dashboard/history", label: "Your orders" },
			{ href: "/terms", label: "Terms" },
			{ href: "/privacy", label: "Privacy" },
		],
	},
] as const

export const SiteFooter = () => (
	<footer className="surface-ink page-x pt-24 pb-10">
		<div className="grid-12 gap-y-14">
			<div className="col-span-4 sm:col-span-8 lg:col-span-5">
				<Mark className="h-14 w-auto" />
				<p className="mt-6 max-w-[34ch] font-heading text-xl leading-snug">
					Clothing cut to order and finished by hand.
				</p>
			</div>
			{COLUMNS.map((column) => (
				<div key={column.title} className="col-span-2 sm:col-span-2 lg:col-span-2">
					<p className="label">{column.title}</p>
					<ul className="mt-5 space-y-3">
						{column.links.map((link) => (
							<li key={link.label}>
								<Link
									href={link.href}
									className="text-sm underline-offset-4 hover:underline"
									{...(link.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
								>
									{link.label}
								</Link>
							</li>
						))}
					</ul>
				</div>
			))}
		</div>
		<Wordmark className="mt-24 h-auto w-full opacity-95" />
		<div className="mt-8 flex flex-col justify-between gap-3 border-t border-border pt-6 sm:flex-row">
			<p className="label">© {new Date().getFullYear()} Yudee&apos;s Atelier</p>
			<p className="label">Prices in Nigerian naira</p>
		</div>
	</footer>
)
