import { formatNaira, type Kobo } from "@/lib/money"
import { cn } from "@/lib/utils"

type PriceProps = { amount: Kobo; from?: boolean; className?: string }

export const Price = ({ amount, from, className }: PriceProps) => (
	<span className={cn("font-mono text-[13px] tracking-[0.02em] tabular-nums", className)}>
		{from ? <span className="text-muted-foreground">From </span> : null}
		{formatNaira(amount)}
	</span>
)
