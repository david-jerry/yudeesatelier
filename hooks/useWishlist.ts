"use client"

import { useMemo } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { addToWishlist, getWishlist, removeFromWishlist } from "@/actions/wishlist"
import { useAuth } from "@/hooks/useAuth"
import { queryKeys } from "@/lib/query-keys"
import { unwrap } from "@/lib/unwrap"
import type { FullWishlistItem } from "@/db/models/wishlist"

export function useWishlist() {
	const { isAuthenticated } = useAuth()

	const query = useQuery({
		queryKey: queryKeys.wishlist.all,
		queryFn: async () => unwrap(await getWishlist()),
		enabled: isAuthenticated,
		staleTime: 15 * 60_000,
	})

	const wishlistedIds = useMemo(
		() => new Set((query.data ?? []).map((item) => item.productId)),
		[query.data],
	)

	return {
		...query,
		wishlist: query.data ?? [],
		wishlistedIds,
		isInWishlist: (productId: string) => wishlistedIds.has(productId),
	}
}

type ToggleVars = { productId: string; saved: boolean }

/** Optimistic save/unsave. Rolls back and toasts if the server refuses. */
export function useToggleWishlist() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationKey: ["wishlist", "toggle"],
		mutationFn: async ({ productId, saved }: ToggleVars) =>
			unwrap(saved ? await removeFromWishlist(productId) : await addToWishlist(productId)) ?? null,
		onMutate: async ({ productId, saved }) => {
			await queryClient.cancelQueries({ queryKey: queryKeys.wishlist.all })
			const previous = queryClient.getQueryData<FullWishlistItem[]>(queryKeys.wishlist.all)
			queryClient.setQueryData<FullWishlistItem[]>(queryKeys.wishlist.all, (items = []) =>
				saved
					? items.filter((item) => item.productId !== productId)
					: [...items, { productId } as FullWishlistItem],
			)
			return { previous }
		},
		onError: (error, _vars, context) => {
			queryClient.setQueryData(queryKeys.wishlist.all, context?.previous)
			toast.error(error.message)
		},
		onSuccess: (_data, { saved }) => toast.success(saved ? "Removed from saved" : "Saved"),
		onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.wishlist.all }),
	})
}
