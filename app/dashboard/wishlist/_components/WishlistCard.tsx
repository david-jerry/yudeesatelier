"use client"

import Image from "next/image"
import Link from "next/link"
import { Trash2 } from "lucide-react"
import type { FullWishlistItem } from "@/db/models/wishlist"
import { Price } from "@/components/store/Price"
import { useToggleWishlist } from "@/hooks/useWishlist"
import { toKobo } from "@/lib/money"

type WishlistCardProps = { wishlistItem: FullWishlistItem }

/** Saved piece: links to the product page; remove uses the shared optimistic mutation. */
export function WishlistCard({ wishlistItem }: WishlistCardProps) {
	const { product } = wishlistItem
	const toggle = useToggleWishlist()
	const image = product.images?.[0]?.url

	return (
		<article className="group relative">
			<Link href={`/shop/${product.slug}`} className="block">
				<div className="relative aspect-[4/5] overflow-hidden bg-bone">
					{image ? (
						<Image
							src={image}
							alt={product.name}
							fill
							sizes="(min-width: 1024px) 25vw, 50vw"
							className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
						/>
					) : null}
				</div>
				<h3 className="mt-3 font-heading text-[15px] font-medium">{product.name}</h3>
				<Price amount={toKobo(product.basePrice)} className="mt-1 block" />
			</Link>
			<button
				type="button"
				disabled={toggle.isPending}
				onClick={() => toggle.mutate({ productId: product.id, saved: true })}
				aria-label={`Remove ${product.name} from saved`}
				className="absolute right-3 top-3 grid size-9 place-items-center bg-paper/90 transition-opacity hover:opacity-70 disabled:opacity-40"
			>
				<Trash2 className="size-4" strokeWidth={1.5} />
			</button>
		</article>
	)
}
