"use client"

import type { SizeVariantDTO } from "@/types/store"
import { cn } from "@/lib/utils"

type SizeSelectorProps = {
	variants: SizeVariantDTO[]
	value: string | null
	onChange: (variantId: string) => void
	disabled?: boolean
}

/** Square mono chips, one per size (DESIGN.md §5). Rendered as a radio group. */
export const SizeSelector = ({ variants, value, onChange, disabled }: SizeSelectorProps) => (
	<div role="radiogroup" aria-label="Size" className="flex flex-wrap gap-2">
		{variants.map((variant) => {
			const selected = variant.id === value
			return (
				<button
					key={variant.id}
					type="button"
					role="radio"
					aria-checked={selected}
					disabled={disabled}
					onClick={() => onChange(variant.id)}
					className={cn(
						"h-12 min-w-12 border px-3 font-mono text-xs tracking-[0.08em] transition-colors",
						selected
							? "border-foreground bg-foreground text-background"
							: "border-border hover:border-foreground",
						disabled && "cursor-not-allowed line-through opacity-40",
					)}
				>
					{variant.size}
				</button>
			)
		})}
	</div>
)
