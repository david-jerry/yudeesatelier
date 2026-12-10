import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

type ListSkeletonProps = {
	rows?: number
	/** Leading media: a 4:5 thumbnail, a square avatar, or nothing. */
	media?: "thumb" | "avatar" | "none"
}

/** Placeholder rows for back-office lists while the first page loads. */
export const ListSkeleton = ({ rows = 5, media = "none" }: ListSkeletonProps) => (
	<div aria-busy="true" aria-label="Loading" className="border-t border-border">
		{Array.from({ length: rows }, (_, i) => (
			<div key={i} className="flex items-center gap-6 border-b border-border px-1 py-5 md:px-4">
				{media !== "none" && (
					<Skeleton
						className={cn("shrink-0 rounded-none bg-muted", media === "thumb" ? "aspect-4/5 w-16" : "size-10")}
					/>
				)}
				<div className="flex flex-1 flex-col gap-3">
					<Skeleton className="h-4 w-48 max-w-full rounded-none bg-muted" />
					<Skeleton className="h-3 w-32 rounded-none bg-muted" />
				</div>
				<div className="hidden flex-col items-end gap-2 md:flex">
					<Skeleton className="h-2.5 w-12 rounded-none bg-muted" />
					<Skeleton className="h-4 w-20 rounded-none bg-muted" />
				</div>
			</div>
		))}
	</div>
)
