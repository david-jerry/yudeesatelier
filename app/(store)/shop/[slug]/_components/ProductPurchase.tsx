"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Price } from "@/components/store/Price"
import { SizeSelector } from "@/components/store/SizeSelector"
import { WishlistToggle } from "@/components/store/WishlistToggle"
import { useCartStore } from "@/hooks/useZustand"
import type { ProductDetailDTO } from "@/types/store"

export const ProductPurchase = ({ product }: { product: ProductDetailDTO }) => {
	const [variantId, setVariantId] = useState<string | null>(
		product.variants.length === 1 ? product.variants[0].id : null,
	)
	const add = useCartStore((s) => s.add)
	const openBag = useCartStore((s) => s.setOpen)
	const variant = product.variants.find((v) => v.id === variantId) ?? null
	const soldOut = product.soldOut || product.variants.length === 0

	const addToBag = () => {
		if (!variant) {
			toast("Choose a size first")
			return
		}
		add({
			productId: product.id,
			variantId: variant.id,
			slug: product.slug,
			name: product.name,
			size: variant.size,
			unitPrice: variant.price,
			image: product.images[0]?.url ?? null,
		})
		openBag(true)
	}

	return (
		<div className="flex flex-col">
			{product.tag ? <p className="label">{product.tag.name}</p> : null}
			<h1 className="mt-3 font-heading text-3xl leading-tight font-semibold md:text-4xl">{product.name}</h1>
			<Price amount={variant?.price ?? product.priceFrom} from={!variant && product.variants.length > 1} className="mt-3 text-base" />

			<div className="mt-10">
				<div className="mb-3 flex items-baseline justify-between">
					<span className="label text-foreground">Size</span>
					{variant ? <span className="label">Selected: {variant.size}</span> : null}
				</div>
				<SizeSelector variants={product.variants} value={variantId} onChange={setVariantId} disabled={soldOut} />
			</div>

			<div className="mt-8 flex gap-2">
				<Button size="cta" className="flex-1" onClick={addToBag} disabled={soldOut}>
					{soldOut ? "Sold out" : variant ? "Add to bag" : "Select a size"}
				</Button>
				<WishlistToggle productId={product.id} productName={product.name} className="size-13 border border-border" />
			</div>
			{!soldOut && product.stock > 0 && product.stock <= 3 ? (
				<p className="label mt-3 text-foreground">Only {product.stock} left</p>
			) : null}

			<Accordion type="multiple" defaultValue={["details"]} className="mt-12 border-t border-border">
				<AccordionItem value="details" className="border-border">
					<AccordionTrigger className="label py-5 text-foreground hover:no-underline">Details</AccordionTrigger>
					<AccordionContent>
						{product.description ? (
							<div
								className="prose prose-sm max-w-none text-muted-foreground prose-p:leading-relaxed"
								// Sanitised on the server (actions/storefront.ts).
								dangerouslySetInnerHTML={{ __html: product.description }}
							/>
						) : (
							<p className="text-sm text-muted-foreground">Cut to order and finished by hand.</p>
						)}
					</AccordionContent>
				</AccordionItem>
				<AccordionItem value="fit" className="border-border">
					<AccordionTrigger className="label py-5 text-foreground hover:no-underline">Size and fit</AccordionTrigger>
					<AccordionContent>
						<MeasurementTable product={product} />
					</AccordionContent>
				</AccordionItem>
				<AccordionItem value="delivery" className="border-border">
					<AccordionTrigger className="label py-5 text-foreground hover:no-underline">Delivery and returns</AccordionTrigger>
					<AccordionContent className="space-y-2 text-sm text-muted-foreground">
						<p>Made to order pieces are finished and dispatched within 7 to 14 working days.</p>
						<p>Delivery is arranged after payment; we will confirm the timing by email.</p>
					</AccordionContent>
				</AccordionItem>
			</Accordion>
		</div>
	)
}

const MeasurementTable = ({ product }: { product: ProductDetailDTO }) => {
	const keys = Array.from(new Set(product.variants.flatMap((v) => v.measurements.map((m) => m.key))))
	if (keys.length === 0) {
		return <p className="text-sm text-muted-foreground">Measurements are taken for each order.</p>
	}
	return (
		<div className="overflow-x-auto">
			<table className="w-full font-mono text-[12px]">
				<thead>
					<tr className="border-b border-border text-left">
						<th className="py-2 pr-4 font-normal text-muted-foreground">Size</th>
						{keys.map((key) => (
							<th key={key} className="py-2 pr-4 font-normal capitalize text-muted-foreground">
								{key}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{product.variants.map((variant) => (
						<tr key={variant.id} className="border-b border-border last:border-0">
							<td className="py-2 pr-4">{variant.size}</td>
							{keys.map((key) => {
								const m = variant.measurements.find((x) => x.key === key)
								return (
									<td key={key} className="py-2 pr-4 tabular-nums">
										{m ? `${m.value} ${m.unit}` : "–"}
									</td>
								)
							})}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	)
}
