import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

type LoadMoreButtonProps = {
	onClick: () => void
	isLoading: boolean
	label?: string
}

/** Secondary "Load more" button under an infinite list. */
export const LoadMoreButton = ({ onClick, isLoading, label = "Load more" }: LoadMoreButtonProps) => (
	<div className="flex justify-center pt-10">
		<Button
			variant="outline"
			disabled={isLoading}
			onClick={onClick}
			className="h-12 min-w-48 rounded-none border-foreground font-mono text-[11px] uppercase tracking-[0.08em]"
		>
			{isLoading ? <Loader2 className="size-4 animate-spin" aria-label="Loading" /> : label}
		</Button>
	</div>
)
