"use client"

import * as React from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
	Edit2,
	MoreHorizontal,
	Trash2,
	Image as ImageIcon,
	Plus,
} from "lucide-react"
import { toast } from "sonner"
import Image from "next/image"
import Link from "next/link"
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { getProducts, deleteProduct } from "@/actions/products"
import { cn } from "@/lib/utils"
import { queryKeys } from "@/lib/query-keys"
import { useAuth } from "@/hooks/useAuth"
import { useDashboardList } from "@/hooks/useDashboardList"
import { ListHeader } from "@/components/dashboard/ListHeader"
import { ListBody } from "@/components/dashboard/ListBody"
import { ListSkeleton } from "@/components/dashboard/ListSkeleton"
import { RestrictedAccess } from "@/components/dashboard/RestrictedAccess"
import { ListRow, ListRows } from "@/components/dashboard/ListRow"
import { Meta } from "@/components/dashboard/Meta"
import { StatusBadge } from "@/components/dashboard/StatusBadge"
import { formatNaira, toKobo } from "@/lib/money"

export function ProductList() {
	const queryClient = useQueryClient()
	const { isAdmin } = useAuth()

	const list = useDashboardList({
		queryKey: queryKeys.dashboard.products.list,
		fetchPage: getProducts,
	})
	const allProducts = list.items

	const { mutate: handleRemove } = useMutation({
		mutationFn: deleteProduct,
		onSuccess: (res) => {
			if (res.success) {
				toast.success(res.message)
				queryClient.invalidateQueries({
					queryKey: queryKeys.dashboard.products.all,
				})
			} else {
				toast.error(res.message)
			}
		},
	})

	if (!isAdmin) return <RestrictedAccess />

	return (
		<div className="space-y-10">
			<ListHeader
				eyebrow="Studio"
				title="Products"
				description={`${allProducts.length} ${allProducts.length === 1 ? "piece" : "pieces"}`}
				search={{
					value: list.search,
					onChange: list.setSearch,
					placeholder: "Search products",
				}}
				actions={
					<Button
						asChild
						className="h-10 shrink-0 rounded-none px-4 font-mono text-[11px] uppercase tracking-[0.08em]"
					>
						<Link href="/dashboard/products/new">
							<Plus className="size-3.5" strokeWidth={1.5} />
							Add product
						</Link>
					</Button>
				}
			/>

			<ListBody
				list={list}
				skeleton={<ListSkeleton rows={6} media="thumb" />}
				empty={{
					title: "No products yet",
					description: "Add your first piece to see it here.",
					noun: "products",
				}}
			>
				<ListRows>
					{allProducts.map((product) => (
						<ListRow key={product.id} className="flex-row items-center gap-4 md:gap-8">
							<div className="relative aspect-4/5 w-16 shrink-0 overflow-hidden bg-muted">
								{product.images?.[0]?.url ? (
									<Image
										src={product.images[0].url}
										alt=""
										fill
										sizes="64px"
										className="object-cover"
									/>
								) : (
									<div className="flex h-full w-full items-center justify-center">
										<ImageIcon aria-hidden className="size-4 text-muted-foreground/50" strokeWidth={1.5} />
									</div>
								)}
							</div>

							<div className="min-w-0 flex-1 space-y-1.5">
								<div className="flex items-center gap-2">
									<h3 className="truncate font-heading text-[15px] font-medium">
										<Link href={`/dashboard/products/${product.id}/edit`} className="hover:text-primary">
											{product.name}
										</Link>
									</h3>
									{product.featured && <StatusBadge status="featured" label="Featured" className="hidden h-5 sm:inline-flex" />}
								</div>
								<p className="label truncate">{product.slug}</p>
								<p className="font-mono text-[12px] tabular-nums md:hidden">
									{formatNaira(toKobo(product.basePrice))} · {product.stock} in stock
								</p>
							</div>

							<Meta label="Price" className="hidden w-28 text-right md:block">
								{formatNaira(toKobo(product.basePrice))}
							</Meta>
							<Meta label="Stock" className="hidden w-20 text-right md:block">
								<span className={cn(product.stock < 5 && "text-destructive")}>{product.stock}</span>
							</Meta>

							<DropdownMenu>
								<DropdownMenuTrigger asChild>
									<Button
										variant="ghost"
										size="icon"
										aria-label={`Actions for ${product.name}`}
										className="size-10 shrink-0 rounded-none hover:bg-accent"
									>
										<MoreHorizontal className="size-4" strokeWidth={1.5} />
									</Button>
								</DropdownMenuTrigger>
								<DropdownMenuContent align="end" className="min-w-44 rounded-none border-border shadow-none">
									<DropdownMenuItem
										asChild
										className="rounded-none font-mono text-[11px] uppercase tracking-[0.08em] focus:bg-accent"
									>
										<Link href={`/dashboard/products/${product.id}/edit`}>
											<Edit2 className="size-3.5" strokeWidth={1.5} /> Edit product
										</Link>
									</DropdownMenuItem>
									<DropdownMenuSeparator />
									<DropdownMenuItem
										className="rounded-none font-mono text-[11px] uppercase tracking-[0.08em] text-destructive focus:bg-destructive/10 focus:text-destructive"
										onClick={() =>
											confirm(`Delete ${product.name}? This can't be undone.`) &&
											handleRemove(product.id)
										}
									>
										<Trash2 className="size-3.5" strokeWidth={1.5} /> Delete product
									</DropdownMenuItem>
								</DropdownMenuContent>
							</DropdownMenu>
						</ListRow>
					))}
				</ListRows>
			</ListBody>

		</div>
	)
}
