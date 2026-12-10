"use client"

import Image from "next/image"
import Link from "next/link"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { selectBagCount, selectBagSubtotal, useCartStore } from "@/hooks/useZustand"
import { Price } from "./Price"
import { QuantityStepper } from "./QuantityStepper"

/** Right-hand bag drawer (DESIGN.md §5). Open state lives in the cart store. */
export const BagSheet = () => {
	const isOpen = useCartStore((s) => s.isOpen)
	const setOpen = useCartStore((s) => s.setOpen)
	const lines = useCartStore((s) => s.lines)
	const setQuantity = useCartStore((s) => s.setQuantity)
	const remove = useCartStore((s) => s.remove)
	const count = useCartStore(selectBagCount)
	const subtotal = useCartStore(selectBagSubtotal)

	return (
		<Sheet open={isOpen} onOpenChange={setOpen}>
			<SheetContent side="right" className="w-full gap-0 p-0 sm:max-w-[440px]">
				<SheetHeader className="border-b border-border px-6 py-5">
					<SheetTitle className="label text-foreground">Bag ({count})</SheetTitle>
					<SheetDescription className="sr-only">Review the pieces in your bag</SheetDescription>
				</SheetHeader>

				{lines.length === 0 ? (
					<div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
						<p className="display text-5xl">Your bag is empty</p>
						<p className="max-w-[28ch] text-sm text-muted-foreground">
							Pieces you add will wait here until you are ready.
						</p>
						<Button asChild size="cta" variant="outline" onClick={() => setOpen(false)}>
							<Link href="/shop">Browse the collection</Link>
						</Button>
					</div>
				) : (
					<ul className="flex-1 divide-y divide-border overflow-y-auto px-6">
						{lines.map((line) => (
							<li key={line.variantId} className="flex gap-4 py-5">
								<Link
									href={`/shop/${line.slug}`}
									onClick={() => setOpen(false)}
									className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden bg-bone"
								>
									{line.image ? (
										<Image src={line.image} alt={line.name} fill sizes="96px" className="object-cover" />
									) : null}
								</Link>
								<div className="flex min-w-0 flex-1 flex-col">
									<div className="flex items-start justify-between gap-2">
										<p className="font-heading text-sm leading-snug font-medium">{line.name}</p>
										<button
											type="button"
											onClick={() => remove(line.variantId)}
											aria-label={`Remove ${line.name}, size ${line.size}`}
											className="-mr-2 -mt-1 grid size-8 shrink-0 place-items-center hover:opacity-60"
										>
											<X className="size-3.5" />
										</button>
									</div>
									<p className="label mt-1.5">Size {line.size}</p>
									<div className="mt-auto flex items-end justify-between pt-3">
										<QuantityStepper
											value={line.quantity}
											label={line.name}
											onChange={(next) => setQuantity(line.variantId, next)}
										/>
										<Price amount={line.unitPrice * line.quantity} />
									</div>
								</div>
							</li>
						))}
					</ul>
				)}

				{lines.length > 0 ? (
					<SheetFooter className="gap-4 border-t border-border p-6">
						<div className="flex items-baseline justify-between">
							<span className="label text-foreground">Subtotal</span>
							<Price amount={subtotal} className="text-base" />
						</div>
						<p className="text-xs text-muted-foreground">Delivery is calculated at checkout.</p>
						<Button asChild size="cta" className="w-full" onClick={() => setOpen(false)}>
							<Link href="/checkout">Checkout</Link>
						</Button>
					</SheetFooter>
				) : null}
			</SheetContent>
		</Sheet>
	)
}
