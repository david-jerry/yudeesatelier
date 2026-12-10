"use client"

import { useQuery } from "@tanstack/react-query"
import { getProduct } from "@/actions/products"
import { unwrap } from "@/lib/unwrap"
import { queryKeys } from "@/lib/query-keys"
import { useAuth } from "@/hooks/useAuth"
import { RestrictedAccess } from "@/components/dashboard/RestrictedAccess"
import { EmptyState } from "@/components/dashboard/EmptyState"
import { ListSkeleton } from "@/components/dashboard/ListSkeleton"
import { ProductEditor } from "./ProductEditor"

/** Loads one product fresh from the server, then opens it in the editor. */
export function EditProduct({ id }: { id: string }) {
	const { isAdmin } = useAuth()
	const { data, isPending, error } = useQuery({
		queryKey: queryKeys.dashboard.products.detail(id),
		queryFn: async () => unwrap(await getProduct(id)),
		enabled: isAdmin,
		// Always open the saved state, never a stale copy.
		staleTime: 0,
		gcTime: 0,
	})

	if (!isAdmin) return <RestrictedAccess />
	if (isPending) return <ListSkeleton rows={4} />
	if (error || !data) return <EmptyState title="Product not found" description={error?.message ?? "It may have been deleted."} action={{ label: "Back to products", href: "/dashboard/products" }} />
	return <ProductEditor key={data.id} product={data} />
}
