"use client"

import { useState } from "react"
import { Slider } from "@/components/ui/slider"
import { formatNaira } from "@/lib/money"

const PRICE_STEP = 500_000 // ₦5,000 in kobo

type PriceRangeProps = {
	/** Most expensive piece in the shop, in kobo. */
	ceiling: number
	min?: number
	max?: number
	onCommit: (range: { min?: number; max?: number }) => void
}

/** Two-handle price range. Shows a draft while dragging; the URL changes on release. */
export const PriceRange = ({ ceiling, min, max, onCommit }: PriceRangeProps) => {
	const top = Math.max(PRICE_STEP, Math.ceil(ceiling / PRICE_STEP) * PRICE_STEP)
	const [draft, setDraft] = useState<[number, number] | null>(null)
	const [low, high] = draft ?? [min ?? 0, Math.min(max ?? top, top)]

	return (
		<div className="space-y-5">
			<div className="flex justify-between font-mono text-[11px] text-foreground">
				<span>{formatNaira(low)}</span>
				<span>{high >= top ? `${formatNaira(top)}+` : formatNaira(high)}</span>
			</div>
			<Slider
				min={0}
				max={top}
				step={PRICE_STEP}
				minStepsBetweenThumbs={1}
				value={[low, high]}
				onValueChange={([a, b]) => setDraft([a, b])}
				onValueCommit={([a, b]) => {
					onCommit({ min: a > 0 ? a : undefined, max: b < top ? b : undefined })
					setDraft(null)
				}}
				aria-label="Price range"
			/>
		</div>
	)
}
