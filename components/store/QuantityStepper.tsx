"use client"

import { Minus, Plus } from "lucide-react"
import { MAX_LINE_QUANTITY } from "@/lib/validation/checkout"
import { cn } from "@/lib/utils"

type QuantityStepperProps = {
	value: number
	onChange: (next: number) => void
	label: string
	className?: string
}

export const QuantityStepper = ({ value, onChange, label, className }: QuantityStepperProps) => (
	<div
		role="group"
		aria-label={`Quantity for ${label}`}
		className={cn("inline-flex h-9 items-center border border-border font-mono text-xs", className)}
	>
		<button
			type="button"
			aria-label="Decrease quantity"
			disabled={value <= 1}
			onClick={() => onChange(value - 1)}
			className="grid size-9 place-items-center transition-colors hover:bg-accent disabled:opacity-30"
		>
			<Minus className="size-3" />
		</button>
		<span aria-live="polite" className="w-8 text-center tabular-nums">
			{value}
		</span>
		<button
			type="button"
			aria-label="Increase quantity"
			disabled={value >= MAX_LINE_QUANTITY}
			onClick={() => onChange(value + 1)}
			className="grid size-9 place-items-center transition-colors hover:bg-accent disabled:opacity-30"
		>
			<Plus className="size-3" />
		</button>
	</div>
)
