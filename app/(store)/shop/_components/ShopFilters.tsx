"use client"

import { useId } from "react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { useShopFacets } from "@/hooks/useShop"
import { useShopParams } from "@/hooks/useShopParams"
import { countActiveFilters } from "@/lib/shop-params"
import { cn } from "@/lib/utils"
import { PriceRange } from "./PriceRange"

const OptionButton = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) => (
	<button
		type="button"
		aria-pressed={active}
		onClick={onClick}
		className={cn(
			"flex w-full items-center justify-between py-1.5 text-left text-sm transition-colors",
			active ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground",
		)}
	>
		{children}
	</button>
)

const SECTIONS = ["category", "size", "price"]

/** Availability, category, size and price. Used in the desktop column and the mobile sheet. */
export const ShopFilters = () => {
	const { filters, setParams } = useShopParams()
	const { data: facets } = useShopFacets()
	const active = countActiveFilters(filters)
	// The panel renders twice (desktop column + phone sheet), so ids must be unique.
	const stockId = useId()

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between border-b border-border pb-5">
				<Label htmlFor={stockId} className="text-sm font-normal">
					In stock only
				</Label>
				<Switch
					id={stockId}
					checked={filters.inStock}
					onCheckedChange={(checked) => setParams({ stock: checked ? 1 : undefined })}
				/>
			</div>

			<Accordion type="multiple" defaultValue={SECTIONS}>
				{facets && facets.tags.length > 0 ? (
					<AccordionItem value="category" className="border-border">
						<AccordionTrigger className="label py-4 text-foreground hover:no-underline">Category</AccordionTrigger>
						<AccordionContent>
							<OptionButton active={!filters.tag} onClick={() => setParams({ tag: undefined })}>
								All
							</OptionButton>
							{facets.tags.map((tag) => (
								<OptionButton key={tag.slug} active={filters.tag === tag.slug} onClick={() => setParams({ tag: tag.slug })}>
									<span>{tag.name}</span>
									<span className="font-mono text-[11px] text-muted-foreground">{tag.count}</span>
								</OptionButton>
							))}
						</AccordionContent>
					</AccordionItem>
				) : null}

				{facets && facets.sizes.length > 0 ? (
					<AccordionItem value="size" className="border-border">
						<AccordionTrigger className="label py-4 text-foreground hover:no-underline">Size</AccordionTrigger>
						<AccordionContent>
							<div className="flex flex-wrap gap-2">
								{facets.sizes.map((size) => {
									const selected = filters.size === size
									return (
										<button
											key={size}
											type="button"
											aria-pressed={selected}
											onClick={() => setParams({ size: selected ? undefined : size })}
											className={cn(
												"h-10 min-w-10 border px-2 font-mono text-[11px] transition-colors",
												selected ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground",
											)}
										>
											{size}
										</button>
									)
								})}
							</div>
						</AccordionContent>
					</AccordionItem>
				) : null}

				{facets && facets.priceMax > 0 ? (
					<AccordionItem value="price" className="border-border">
						<AccordionTrigger className="label py-4 text-foreground hover:no-underline">Price</AccordionTrigger>
						<AccordionContent className="px-1 pt-1 pb-6">
							<PriceRange
								// Remount when the URL changes from elsewhere (a chip, "clear all").
								key={`${filters.minPrice ?? 0}-${filters.maxPrice ?? 0}`}
								ceiling={facets.priceMax}
								min={filters.minPrice}
								max={filters.maxPrice}
								onCommit={({ min, max }) => setParams({ min, max })}
							/>
						</AccordionContent>
					</AccordionItem>
				) : null}
			</Accordion>

			{active > 0 ? (
				<button
					type="button"
					onClick={() => setParams({ tag: undefined, size: undefined, min: undefined, max: undefined, stock: undefined })}
					className="label text-foreground underline underline-offset-4"
				>
					Clear filters
				</button>
			) : null}
		</div>
	)
}
