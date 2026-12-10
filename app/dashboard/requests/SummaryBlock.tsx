type SummaryBlockProps = {
	label: string
	value: string
	subValue?: string
}

/** A labelled value with an optional mono sub-line, for a request's summary grid. */
export function SummaryBlock({ label, value, subValue }: SummaryBlockProps) {
	return (
		<div className="min-w-0 space-y-2 bg-background p-5">
			<p className="label">{label}</p>
			<p className="truncate font-heading text-[15px] font-medium">{value}</p>
			{subValue && <p className="truncate font-mono text-[11px] text-muted-foreground">{subValue}</p>}
		</div>
	)
}
