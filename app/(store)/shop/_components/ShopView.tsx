"use client"

import { useEffect, useState } from "react"
import { SlidersHorizontal, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { ProductGrid, ProductGridSkeleton } from "@/components/store/ProductGrid"
import { useShopFacets, useShopProducts } from "@/hooks/useShop"
import { useShopParams } from "@/hooks/useShopParams"
import { useDebounce } from "@/hooks/use-debounce"
import { countActiveFilters, toShopQuery } from "@/lib/shop-params"
import { ActiveFilters } from "./ActiveFilters"
import { ShopFilters } from "./ShopFilters"
import { SortSelect } from "./SortSelect"

export const ShopView = () => {
	const { filters, setParams, clear, autoFocusSearch } = useShopParams()
	const query = useShopProducts(toShopQuery(filters))
	const { data: facets } = useShopFacets()
	const products = query.data?.pages.flatMap((page) => page.records) ?? []
	const activeTag = facets?.tags.find((tag) => tag.slug === filters.tag)
	const activeCount = countActiveFilters(filters)
	const removeFilter = (updates: Record<string, undefined>) => setParams(updates)
	const clearAll = clear

	return (
		<div className="page-x pt-28 pb-24 lg:pt-36">
			<div className="flex flex-col gap-6 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
				<div>
					<p className="label">{activeTag ? "Category" : "The collection"}</p>
					<h1 className="display mt-3 text-[clamp(56px,9vw,144px)]">{activeTag?.name ?? "Shop"}</h1>
				</div>
				<div className="flex items-center gap-3">
					<SearchBox current={filters.search ?? ""} autoFocus={autoFocusSearch} onSearch={(q) => setParams({ q })} />
					<Sheet>
						<SheetTrigger asChild>
							<Button variant="outline" className="h-10 gap-2 font-mono text-[11px] uppercase tracking-[0.08em] lg:hidden">
								<SlidersHorizontal className="size-3.5" /> Filter
								{activeCount > 0 ? (
									<span className="grid size-5 place-items-center bg-foreground text-[10px] text-background" aria-label={`${activeCount} active`}>
										{activeCount}
									</span>
								) : null}
							</Button>
						</SheetTrigger>
						<SheetContent side="left" className="w-full overflow-y-auto p-6 pt-14 sm:max-w-sm">
							<SheetTitle className="label text-foreground">Filters</SheetTitle>
							<SheetDescription className="sr-only">Narrow the collection</SheetDescription>
							<div className="mt-6">
								<ShopFilters />
							</div>
							<SheetClose asChild>
								<Button size="cta" className="mt-10 w-full">
									{query.isPending ? "Show pieces" : `Show ${products.length}${query.hasNextPage ? "+" : ""} ${products.length === 1 ? "piece" : "pieces"}`}
								</Button>
							</SheetClose>
						</SheetContent>
					</Sheet>
				</div>
			</div>

			<div className="grid-12 mt-10">
				<aside className="hidden lg:col-span-3 lg:block" aria-label="Filters">
					<div className="sticky top-24 pr-8">
						<ShopFilters />
					</div>
				</aside>

				<section className="col-span-4 sm:col-span-8 lg:col-span-9" aria-live="polite" aria-busy={query.isPending}>
					<div className="mb-8 flex flex-col-reverse gap-4 sm:flex-row sm:items-start sm:justify-between">
						<ActiveFilters filters={filters} facets={facets} onRemove={removeFilter} onClearAll={clearAll} />
						<div className="sm:ml-auto">
							<SortSelect value={filters.sort} onChange={(sort) => setParams({ sort: sort === "new" ? undefined : sort })} />
						</div>
					</div>
					{query.isPending ? (
						<ProductGridSkeleton columns={3} count={6} />
					) : query.isError ? (
						<EmptyState
							title="Something went wrong"
							body="We couldn't load the collection. Please try again."
							action={{ label: "Try again", onClick: () => query.refetch() }}
						/>
					) : products.length === 0 ? (
						<EmptyState
							title="Nothing matches"
							body="Try a different size or category, or clear your filters."
							action={{ label: "Clear filters", onClick: clearAll }}
						/>
					) : (
						<>
							<ProductGrid products={products} columns={3} priorityCount={3} />
							<LoadMore
								hasMore={Boolean(query.hasNextPage)}
								loading={query.isFetchingNextPage}
								onLoad={() => query.fetchNextPage()}
								shown={products.length}
							/>
						</>
					)}
				</section>
			</div>
		</div>
	)
}

/**
 * The search text follows the URL: a chip or "clear all" changes the URL and the box
 * takes the new value. Typing pushes to the URL only when the text differs from it, so
 * a stale debounce (or React's dev double-effect) can never put an old search back.
 */
const SearchBox = ({
	current,
	autoFocus,
	onSearch,
}: {
	current: string
	autoFocus: boolean
	onSearch: (q: string) => void
}) => {
	const [value, setValue] = useState(current)
	const [synced, setSynced] = useState(current)
	if (current !== synced) {
		setSynced(current)
		setValue(current)
	}
	const debounced = useDebounce(value, 350)

	useEffect(() => {
		const q = debounced.trim()
		// Only the text the user is looking at may reach the URL.
		if (q === current || q !== value.trim()) return
		onSearch(q)
		// eslint-disable-next-line react-hooks/exhaustive-deps -- run only when the debounced text settles
	}, [debounced])

	return (
		<label className="flex h-10 w-full items-center gap-2 border-b border-foreground md:w-64">
			<Search className="size-3.5 shrink-0" strokeWidth={1.5} />
			<span className="sr-only">Search the collection</span>
			<input
				type="search"
				value={value}
				autoFocus={autoFocus}
				onChange={(event) => setValue(event.target.value)}
				placeholder="Search"
				className="h-full w-full bg-transparent font-mono text-[12px] uppercase tracking-[0.06em] outline-none placeholder:text-muted-foreground"
			/>
		</label>
	)
}

const LoadMore = ({
	hasMore,
	loading,
	onLoad,
	shown,
}: {
	hasMore: boolean
	loading: boolean
	onLoad: () => void
	shown: number
}) => (
	<div className="mt-16 flex flex-col items-center gap-4">
		<p className="label">{shown} pieces shown</p>
		{hasMore ? (
			<Button variant="outline" size="cta" onClick={onLoad} disabled={loading} className="min-w-60">
				{loading ? "Loading" : "Load more"}
			</Button>
		) : null}
	</div>
)

const EmptyState = ({
	title,
	body,
	action,
}: {
	title: string
	body: string
	action: { label: string; onClick: () => void }
}) => (
	<div className="flex flex-col items-start gap-5 py-20">
		<p className="display text-6xl">{title}</p>
		<p className="max-w-[40ch] text-sm text-muted-foreground">{body}</p>
		<Button variant="outline" size="cta" onClick={action.onClick}>
			{action.label}
		</Button>
	</div>
)
