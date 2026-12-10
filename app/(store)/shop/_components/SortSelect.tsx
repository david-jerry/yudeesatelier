"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SORT_OPTIONS } from "@/lib/shop-params"
import type { ShopSort } from "@/types/store"

export const SortSelect = ({ value, onChange }: { value: ShopSort; onChange: (sort: ShopSort) => void }) => (
	<Select value={value} onValueChange={(next) => onChange(next as ShopSort)}>
		<SelectTrigger aria-label="Sort" className="h-10 w-auto gap-2 rounded-none border-0 border-b border-foreground px-0 font-mono text-[11px] uppercase tracking-[0.08em] shadow-none">
			<span className="text-muted-foreground">Sort:</span>
			<SelectValue />
		</SelectTrigger>
		<SelectContent align="end" className="rounded-none">
			{SORT_OPTIONS.map((option) => (
				<SelectItem key={option.value} value={option.value}>
					{option.label}
				</SelectItem>
			))}
		</SelectContent>
	</Select>
)
