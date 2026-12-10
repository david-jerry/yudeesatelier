import type { ProductCardDTO } from "@/types/store"
import { cn } from "@/lib/utils"
import { ProductCard, ProductCardSkeleton } from "./ProductCard"

const COLUMNS = {
	4: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4",
	3: "grid-cols-2 lg:grid-cols-3",
} as const

type ProductGridProps = {
	products: ProductCardDTO[]
	columns?: keyof typeof COLUMNS
	priorityCount?: number
	className?: string
}

export const ProductGrid = ({ products, columns = 4, priorityCount = 0, className }: ProductGridProps) => (
	<ul className={cn("grid gap-x-4 gap-y-12 lg:gap-x-6", COLUMNS[columns], className)}>
		{products.map((product, index) => (
			<li key={product.id}>
				<ProductCard product={product} priority={index < priorityCount} />
			</li>
		))}
	</ul>
)

export const ProductGridSkeleton = ({ count = 8, columns = 4 }: { count?: number; columns?: keyof typeof COLUMNS }) => (
	<ul className={cn("grid gap-x-4 gap-y-12 lg:gap-x-6", COLUMNS[columns])} aria-label="Loading products">
		{Array.from({ length: count }, (_, i) => (
			<li key={i}>
				<ProductCardSkeleton />
			</li>
		))}
	</ul>
)
