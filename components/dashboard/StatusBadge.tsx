import { cn } from "@/lib/utils"

type Tone = "positive" | "active" | "neutral" | "negative"

const TONE_BY_STATUS: Record<string, Tone> = {
	paid: "positive",
	delivered: "positive",
	completed: "positive",
	approved: "positive",
	processing: "active",
	shipped: "active",
	staff: "active",
	pending: "neutral",
	hidden: "neutral",
	customer: "neutral",
	failed: "negative",
	cancelled: "negative",
	banned: "negative",
}

const TONE_CLASSES: Record<Tone, string> = {
	positive: "border-primary bg-accent text-accent-foreground",
	active: "border-foreground text-foreground",
	neutral: "border-transparent bg-muted text-muted-foreground",
	negative: "border-destructive text-destructive",
}

type StatusBadgeProps = {
	status: string
	/** Text to show instead of the status itself. */
	label?: string
	className?: string
}

/** Square mono status tag: paid = rose on blush, pending = bone, failed/cancelled = signal outline. */
export const StatusBadge = ({ status, label, className }: StatusBadgeProps) => (
	<span
		className={cn(
			"inline-flex h-6 shrink-0 items-center border px-2 font-mono text-[10px] uppercase leading-none tracking-[0.08em] whitespace-nowrap",
			TONE_CLASSES[TONE_BY_STATUS[status.toLowerCase()] ?? "neutral"],
			className,
		)}
	>
		{label ?? status}
	</span>
)
