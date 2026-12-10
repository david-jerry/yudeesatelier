"use client"

import { useState } from "react"
import { Slider } from "@/components/ui/slider"
import { useShopFacets } from "@/hooks/useShop"
import { useShopParams } from "@/hooks/useShopParams"
import { formatNaira } from "@/lib/money"
import { cn } from "@/lib/utils"

const SORT_OPTIONS = [
	{ value: "new", label: "Newest" },
	{ value: "price-asc", label: "Price, low to high" },
	{ value: "price-desc", label: "Price, high to low" },
] as const

const PRICE_STEP = 500_000 // ₦5,000 in kobo

const OptionButton = ({
	active,
	onClick,
	children,
}: {
	active: boolean
	onClick: () => void
	children: React.ReactNode
}) => (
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

/** Category, size, price and sort controls. Used in the desktop column and the mobile sheet. */
export const ShopFilters = () => {
	const { filters, setParams, clear } = useShopParams()
	const { data: facets } = useShopFacets()
	const priceMax = facets?.priceMax ?? 0
	// While dragging, the slider shows a draft; the URL only changes on release.
	const [draft, setDraft] = useState<number | null>(null)
	const price = draft ?? filters.maxPrice ?? priceMax

	const hasFilters = Boolean(filters.tag || filters.size || filters.maxPrice || filters.search)

	return (
		<div className="space-y-10">
			<fieldset>
				<legend className="label mb-4">Sort</legend>
				{SORT_OPTIONS.map((option) => (
					<OptionButton
						key={option.value}
						active={filters.sort === option.value}
						onClick={() => setParams({ sort: option.value === "new" ? undefined : option.value })}
					>
						{option.label}
					</OptionButton>
				))}
			</fieldset>

			{facets && facets.tags.length > 0 ? (
				<fieldset>
					<legend className="label mb-4">Category</legend>
					<OptionButton active={!filters.tag} onClick={() => setParams({ tag: undefined })}>
						All
					</OptionButton>
					{facets.tags.map((tag) => (
						<OptionButton
							key={tag.slug}
							active={filters.tag === tag.slug}
							onClick={() => setParams({ tag: tag.slug })}
						>
							<span>{tag.name}</span>
							<span className="font-mono text-[11px] text-muted-foreground">{tag.count}</span>
						</OptionButton>
					))}
				</fieldset>
			) : null}

			{facets && facets.sizes.length > 0 ? (
				<fieldset>
					<legend className="label mb-4">Size</legend>
					<div className="flex flex-wrap gap-2">
						{facets.sizes.map((size) => {
							const active = filters.size === size
							return (
								<button
									key={size}
									type="button"
									aria-pressed={active}
									onClick={() => setParams({ size: active ? undefined : size })}
									className={cn(
										"h-10 min-w-10 border px-2 font-mono text-[11px] transition-colors",
										active ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground",
									)}
								>
									{size}
								</button>
							)
						})}
					</div>
				</fieldset>
			) : null}

			{priceMax > 0 ? (
				<fieldset>
					<legend className="label mb-5 flex w-full justify-between">
						<span>Max price</span>
						<span className="text-foreground">{formatNaira(price)}</span>
					</legend>
					<Slider
						min={PRICE_STEP}
						max={Math.ceil(priceMax / PRICE_STEP) * PRICE_STEP}
						step={PRICE_STEP}
						value={[price]}
						onValueChange={([value]) => setDraft(value)}
						onValueCommit={([value]) => {
							setParams({ max: value >= priceMax ? undefined : value })
							setDraft(null)
						}}
						aria-label="Maximum price"
					/>
				</fieldset>
			) : null}

			{hasFilters ? (
				<button type="button" onClick={clear} className="label text-foreground underline underline-offset-4">
					Clear all filters
				</button>
			) : null}
		</div>
	)
}
