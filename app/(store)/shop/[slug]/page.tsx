import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { cache } from "react"
import { getProductDetail, getRelatedProducts } from "@/actions/storefront"
import { ProductGrid } from "@/components/store/ProductGrid"
import { SectionHeading } from "@/components/store/SectionHeading"
import { FadeIn } from "@/components/store/Reveal"
import { JsonLd } from "@/components/seo/JsonLd"
import { breadcrumbJsonLd, productJsonLd } from "@/lib/seo/json-ld"
import { productSummary } from "@/lib/seo/text"
import { ProductGallery } from "./_components/ProductGallery"
import { ProductPurchase } from "./_components/ProductPurchase"

type ProductPageProps = { params: Promise<{ slug: string }> }

// One fetch per request, shared by generateMetadata and the page.
const loadProduct = cache(async (slug: string) => (await getProductDetail(slug)).data ?? null)

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
	const product = await loadProduct((await params).slug)
	if (!product) return { title: "Not found · Yudee's Atelier" }
	const description = productSummary(product.name, product.description)
	const images = product.images.slice(0, 1).map((image) => image.url)
	return {
		title: `${product.name} · Yudee's Atelier`,
		description,
		alternates: { canonical: `/shop/${product.slug}` },
		openGraph: { title: product.name, description, images, type: "website" },
		twitter: { card: "summary_large_image", title: product.name, description, images },
	}
}

export default async function ProductPage({ params }: ProductPageProps) {
	const { slug } = await params
	const [product, related] = await Promise.all([loadProduct(slug), getRelatedProducts(slug, 4)])
	if (!product) notFound()

	return (
		<>
			<JsonLd
				data={[
					productJsonLd(product),
					breadcrumbJsonLd([
						{ name: "Shop", path: "/shop" },
						...(product.tag ? [{ name: product.tag.name, path: `/shop?tag=${encodeURIComponent(product.tag.slug)}` }] : []),
						{ name: product.name, path: `/shop/${product.slug}` },
					]),
				]}
			/>
			<div className="page-x pt-24 lg:pt-28">
				<nav aria-label="Breadcrumb" className="label mb-6 flex gap-2">
					<Link href="/shop" className="hover:text-foreground">
						Shop
					</Link>
					{product.tag ? (
						<>
							<span aria-hidden>/</span>
							<Link href={`/shop?tag=${encodeURIComponent(product.tag.slug)}`} className="hover:text-foreground">
								{product.tag.name}
							</Link>
						</>
					) : null}
					<span aria-hidden>/</span>
					<span aria-current="page" className="text-foreground">
						{product.name}
					</span>
				</nav>
				<div className="grid-12 gap-y-10">
					<div className="col-span-4 sm:col-span-8 lg:col-span-7">
						<ProductGallery images={product.images} name={product.name} />
					</div>
					<div className="col-span-4 sm:col-span-8 lg:col-span-4 lg:col-start-9">
						<div className="lg:sticky lg:top-24">
							<ProductPurchase product={product} />
						</div>
					</div>
				</div>
			</div>

			{related.data && related.data.length > 0 ? (
				<section className="page-x py-24 lg:py-40" aria-labelledby="related">
					<SectionHeading id="related" eyebrow="Keep looking" title="You might also like" />
					<FadeIn className="mt-12">
						<ProductGrid products={related.data} />
					</FadeIn>
				</section>
			) : (
				<div className="pb-24" />
			)}
		</>
	)
}
