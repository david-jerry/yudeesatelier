import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

type ListSkeletonProps = {
	rows?: number
	/** Leading media: a 3:4 thumbnail, a round avatar, or nothing. */
	media?: "thumb" | "avatar" | "none"
}

/** Placeholder rows for back-office lists while the first page loads. */
export const ListSkeleton = ({ rows = 5, media = "none" }: ListSkeletonProps) => (
	<div aria-busy="true" aria-label="Loading" className="grid grid-cols-1 border-t border-border">
		{Array.from({ length: rows }, (_, i) => (
			<div
				key={i}
				className="flex flex-col items-center gap-6 border-b border-border px-4 py-8 md:flex-row"
			>
				{media !== "none" && (
					<Skeleton
						className={cn(
							"bg-bone",
							media === "thumb" ? "aspect-3/4 w-24 rounded-none" : "h-16 w-16 rounded-full",
						)}
					/>
				)}
				<div className="flex w-full flex-1 flex-col items-center gap-3 md:items-start">
					<Skeleton className="h-5 w-48 rounded-none bg-bone" />
					<Skeleton className="h-3 w-32 rounded-none bg-bone" />
				</div>
				<div className="hidden flex-col items-end gap-2 lg:flex">
					<Skeleton className="h-2 w-12 rounded-none bg-bone" />
					<Skeleton className="h-4 w-20 rounded-none bg-bone" />
				</div>
			</div>
		))}
	</div>
)
