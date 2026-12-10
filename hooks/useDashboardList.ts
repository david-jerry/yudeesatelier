"use client"

import { useMemo, useState } from "react"
import { useInfiniteQuery, type QueryKey } from "@tanstack/react-query"
import { useDebounce } from "@/hooks/use-debounce"
import { unwrap } from "@/lib/unwrap"
import type { PaginatedAPIResponse } from "@/types/api"

type ListPageParams = { cursor?: string; search: string }

type UseDashboardListOptions<T> = {
	/** Builds the query key from the debounced search term (use `queryKeys.dashboard.*.list`). */
	queryKey: (search: string) => QueryKey
	/** Server action that returns one page. */
	fetchPage: (params: ListPageParams) => Promise<PaginatedAPIResponse<T>>
	enabled?: boolean
	debounceMs?: number
}

/**
 * Cursor-paginated back-office list with a debounced search box.
 * Failed responses are thrown so TanStack Query reports them as errors.
 */
export const useDashboardList = <T>({
	queryKey,
	fetchPage,
	enabled = true,
	debounceMs = 500,
}: UseDashboardListOptions<T>) => {
	const [search, setSearch] = useState("")
	const debouncedSearch = useDebounce(search, debounceMs)

	const query = useInfiniteQuery({
		queryKey: queryKey(debouncedSearch),
		queryFn: async ({ pageParam }) =>
			unwrap(await fetchPage({ cursor: pageParam, search: debouncedSearch })),
		initialPageParam: undefined as string | undefined,
		getNextPageParam: (lastPage) => lastPage.pagination.nextCursor ?? undefined,
		enabled,
	})

	const items = useMemo(
		() => query.data?.pages.flatMap((page) => page.records) ?? [],
		[query.data],
	)

	return {
		search,
		setSearch,
		items,
		isLoading: query.isLoading,
		isError: query.isError,
		error: query.error,
		refetch: query.refetch,
		hasNextPage: query.hasNextPage,
		isFetchingNextPage: query.isFetchingNextPage,
		fetchNextPage: query.fetchNextPage,
	}
}

export type DashboardList<T> = ReturnType<typeof useDashboardList<T>>
