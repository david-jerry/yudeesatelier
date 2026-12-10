import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import type { ProductCardDTO, ShopFacetsDTO } from "@/types/store"
import { ProductGrid } from "@/components/store/ProductGrid"
import { FadeIn, RevealText, ScrollZoom } from "@/components/store/Reveal"
import { SectionHeading } from "@/components/store/SectionHeading"

export const NewInSection = ({ products }: { products: ProductCardDTO[] }) => {
	if (products.length === 0) return null
	return (
		<section className="page-x py-24 lg:py-40" aria-labelledby="new-in">
			<SectionHeading id="new-in" eyebrow="Just finished" title="New in" href="/shop?sort=new" linkLabel="View all" />
			<FadeIn className="mt-12">
				<ProductGrid products={products} />
			</FadeIn>
		</section>
	)
}

export const EditorialSplit = ({ product }: { product: ProductCardDTO | undefined }) => (
	<section className="grid-12 page-x items-center gap-y-12 pb-24 lg:pb-40">
		<ScrollZoom className="relative col-span-4 aspect-[4/5] bg-bone sm:col-span-8 lg:col-span-6">
			{product?.images[0] ? (
				<Image
					src={product.images[0].url}
					alt={product.images[0].alt}
					fill
					sizes="(min-width: 1024px) 50vw, 100vw"
					className="object-cover"
				/>
			) : (
				<div />
			)}
		</ScrollZoom>
		<div className="col-span-4 sm:col-span-8 lg:col-span-5 lg:col-start-8">
			<p className="label">The atelier</p>
			<RevealText
				lines={["One maker.", "One fitting.", "One piece."]}
				className="display mt-6 text-[clamp(48px,6.5vw,104px)]"
			/>
			<FadeIn>
				<p className="mt-8 max-w-[46ch] text-[15px] leading-relaxed text-muted-foreground">
					Nothing here is made in bulk. Each garment is drafted from your measurements,
					cut on the table and finished by hand, so it fits the way clothes used to.
				</p>
				<Link
					href="/about"
					className="mt-8 inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.12em] underline underline-offset-4"
				>
					Read our story <ArrowUpRight className="size-3.5" />
				</Link>
			</FadeIn>
		</div>
	</section>
)

export const CategoryIndex = ({ facets }: { facets: ShopFacetsDTO | undefined }) => {
	const tags = facets?.tags.filter((tag) => tag.count > 0) ?? []
	if (tags.length === 0) return null
	return (
		<section className="surface-ink page-x py-24 lg:py-40" aria-labelledby="categories">
			<p id="categories" className="label">
				Shop by category
			</p>
			<ul className="mt-10 border-t border-border">
				{tags.map((tag) => (
					<li key={tag.slug} className="border-b border-border">
						<Link
							href={`/shop?tag=${encodeURIComponent(tag.slug)}`}
							className="group flex items-baseline justify-between gap-6 py-6 transition-[padding] duration-500 hover:pl-4"
						>
							<span className="display text-[clamp(44px,8vw,120px)]">{tag.name}</span>
							<span className="label flex items-center gap-2 text-foreground">
								{String(tag.count).padStart(2, "0")} pieces
								<ArrowUpRight className="size-4 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" />
							</span>
						</Link>
					</li>
				))}
			</ul>
		</section>
	)
}

const STEPS = [
	{ title: "Measure", body: "We take your measurements in person or walk you through it over a call." },
	{ title: "Cut", body: "Your pattern is drafted and cut by hand. No two are identical." },
	{ title: "Finish", body: "Seams are pressed, hems hand-stitched, and the piece fitted before it leaves." },
] as const

export const ProcessSection = () => (
	<section className="page-x py-24 lg:py-40" aria-labelledby="process">
		<SectionHeading id="process" eyebrow="How it is made" title="From the form to you" />
		<ol className="mt-14 grid gap-px bg-border sm:grid-cols-3">
			{STEPS.map((step, index) => (
				<li key={step.title} className="bg-background p-8 pl-0 sm:pl-8 sm:first:pl-0">
					<FadeIn>
						<span className="label">{String(index + 1).padStart(2, "0")}</span>
						<h3 className="display mt-6 text-6xl">{step.title}</h3>
						<p className="mt-4 max-w-[32ch] text-sm leading-relaxed text-muted-foreground">{step.body}</p>
					</FadeIn>
				</li>
			))}
		</ol>
	</section>
)
