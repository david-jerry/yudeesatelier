import Image from "next/image"
import Link from "next/link"
import type { ProductCardDTO } from "@/types/store"
import { cn } from "@/lib/utils"
import { Price } from "./Price"
import { WishlistToggle } from "./WishlistToggle"

type ProductCardProps = {
	product: ProductCardDTO
	priority?: boolean
	sizes?: string
	className?: string
}

/** 4:5 image on bone, second image cross-fades on hover; name and price below (DESIGN.md §5). */
export const ProductCard = ({
	product,
	priority,
	sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw",
	className,
}: ProductCardProps) => {
	const [front, back] = product.images
	return (
		<article className={cn("group relative", className)}>
			<Link href={`/shop/${product.slug}`} className="block focus-visible:outline-offset-2">
				<div className="relative aspect-[4/5] overflow-hidden bg-bone">
					{front ? (
						<Image
							src={front.url}
							alt={front.alt}
							fill
							sizes={sizes}
							priority={priority}
							className={cn(
								"object-cover transition-[opacity,transform] duration-700 ease-out group-hover:scale-[1.03]",
								back && "group-hover:opacity-0",
							)}
						/>
					) : (
						<div className="absolute inset-0 grid place-items-center label">Image coming soon</div>
					)}
					{back ? (
						<Image
							src={back.url}
							alt=""
							fill
							sizes={sizes}
							className="object-cover opacity-0 transition-opacity duration-700 ease-out group-hover:opacity-100"
						/>
					) : null}
					<div className="absolute left-3 top-3 flex gap-2">
						{product.soldOut ? (
							<span className="bg-paper px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-signal">
								Sold out
							</span>
						) : product.isNew ? (
							<span className="bg-paper px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em]">
								New
							</span>
						) : null}
					</div>
				</div>
				<div className="mt-3 flex items-start justify-between gap-3 pr-10">
					<h3 className="font-heading text-[15px] leading-snug font-medium">{product.name}</h3>
				</div>
				<div className="mt-1 flex items-center gap-3">
					<Price amount={product.priceFrom} />
					{product.tag ? <span className="label">{product.tag.name}</span> : null}
				</div>
			</Link>
			<WishlistToggle
				productId={product.id}
				productName={product.name}
				className="absolute right-0 top-[calc(100%-3.5rem)]"
			/>
		</article>
	)
}

export const ProductCardSkeleton = () => (
	<div aria-hidden className="animate-pulse">
		<div className="aspect-[4/5] bg-bone" />
		<div className="mt-3 h-4 w-2/3 bg-bone" />
		<div className="mt-2 h-3 w-1/4 bg-bone" />
	</div>
)
