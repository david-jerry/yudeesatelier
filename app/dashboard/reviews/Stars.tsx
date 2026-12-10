import { Star } from "lucide-react"
import { cn } from "@/lib/utils"

/** Five small stars, filled up to `rating`. Decorative: show the number beside it. */
export function Stars({ rating }: { rating: number }) {
	return (
		<span className="flex gap-0.5" aria-hidden>
			{Array.from({ length: 5 }, (_, i) => (
				<Star
					key={i}
					className={cn("size-3", i < rating ? "fill-primary text-primary" : "text-border")}
					strokeWidth={1.5}
				/>
			))}
		</span>
	)
}
