import type { ReactNode } from "react"
import type { DashboardList } from "@/hooks/useDashboardList"
import { EmptyState } from "./EmptyState"
import { LoadMoreButton } from "./LoadMoreButton"

type ListBodyProps<T> = {
	list: DashboardList<T>
	skeleton: ReactNode
	empty: {
		title: string
		description: string
		/** Plural noun for the "no matches" message, e.g. "products". */
		noun: string
	}
	children: ReactNode
}

/** Loading, error, empty and loaded states for a back-office list, plus "Load more". */
export const ListBody = <T,>({ list, skeleton, empty, children }: ListBodyProps<T>) => {
	if (list.isLoading) return skeleton
	if (list.isError)
		return (
			<EmptyState
				title="Couldn't load"
				description={list.error?.message ?? "Something went wrong."}
				action={{ label: "Try again", onClick: () => void list.refetch() }}
			/>
		)
	if (list.items.length === 0)
		return list.search ? (
			<EmptyState
				title={empty.title}
				description={`No ${empty.noun} match "${list.search}".`}
				action={{ label: "Clear search", onClick: () => list.setSearch("") }}
			/>
		) : (
			<EmptyState title={empty.title} description={empty.description} />
		)

	return (
		<>
			{children}
			{list.hasNextPage && (
				<LoadMoreButton
					onClick={() => void list.fetchNextPage()}
					isLoading={list.isFetchingNextPage}
				/>
			)}
		</>
	)
}
