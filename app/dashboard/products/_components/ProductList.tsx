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
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { FullProduct } from "@/db/models/product"
import { ProductActionModal } from "./ProductFormController"
import { getProducts, deleteProduct } from "@/actions/products"
import { cn } from "@/lib/utils"
import { queryKeys } from "@/lib/query-keys"
import { useAuth } from "@/hooks/useAuth"
import { useDashboardList } from "@/hooks/useDashboardList"
import { ListHeader } from "@/components/dashboard/ListHeader"
import { ListBody } from "@/components/dashboard/ListBody"
import { ListSkeleton } from "@/components/dashboard/ListSkeleton"
import { RestrictedAccess } from "@/components/dashboard/RestrictedAccess"

export function ProductList() {
	const queryClient = useQueryClient()
	const [selectedProduct, setSelectedProduct] =
		React.useState<FullProduct | null>(null)
	const [isModalOpen, setIsModalOpen] = React.useState(false)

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

	const openModal = (product: FullProduct | null = null) => {
		setSelectedProduct(product)
		setIsModalOpen(true)
	}

	if (!isAdmin) return <RestrictedAccess />

	return (
		<div className="container mx-auto px-4 py-8 space-y-10">
			<ListHeader
				title="Products"
				description={`${allProducts.length} pieces`}
				search={{
					value: list.search,
					onChange: list.setSearch,
					placeholder: "Search products",
				}}
				actions={
					<Button
						onClick={() => openModal()}
						variant="outline"
						size="icon"
						aria-label="Add product"
						className="h-9 w-9 rounded-none"
					>
						<Plus className="h-4 w-4" />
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
				<div className="grid grid-cols-1 gap-px bg-border/40 border-y border-border/40">
					{allProducts.map((product) => (
						<div
							key={product.id}
							className="group flex flex-col sm:flex-row items-center gap-6 py-6 bg-background transition-colors hover:bg-muted/20 sm:px-4"
						>
							{/* Image Aspect - Leaner size */}
							<div className="relative aspect-3/4 w-32 sm:w-24 overflow-hidden bg-secondary">
								{product.images?.[0]?.url ? (
									<Image
										src={product.images[0].url}
										alt={product.name}
										fill
										className="object-cover transition-transform duration-700 group-hover:scale-105"
									/>
								) : (
									<div className="flex h-full w-full items-center justify-center">
										<ImageIcon className="h-4 w-4 text-muted-foreground/30" />
									</div>
								)}
							</div>

							{/* Info Section */}
							<div className="flex-1 text-center sm:text-left space-y-1">
								<h3 className="font-serif text-lg leading-none tracking-tight">
									{product.name}
								</h3>
								<p className="text-[10px] font-mono uppercase text-muted-foreground tracking-tighter">
									SKU: {product.slug}
								</p>
							</div>

							{/* Metrics - Desktop & Mobile friendly */}
							<div className="flex items-center gap-8 px-4 sm:px-0">
								<div className="text-center sm:text-right min-w-20">
									<p className="text-[9px] uppercase tracking-widest text-muted-foreground mb-1">
										Price
									</p>
									<p className="font-mono text-sm">
										$
										{Number(
											product.basePrice,
										).toLocaleString()}
									</p>
								</div>
								<div className="text-center sm:text-right min-w-15">
									<p className="text-[9px] uppercase tracking-widest text-muted-foreground mb-1">
										Stock
									</p>
									<p
										className={cn(
											"text-sm font-mono",
											product.stock < 5
												? "text-orange-600"
												: "text-primary",
										)}
									>
										{product.stock}
									</p>
								</div>
							</div>

							{/* Actions */}
							<div className="sm:ml-4">
								<DropdownMenu>
									<DropdownMenuTrigger asChild>
										<Button
											variant="ghost"
											size="icon"
											className="h-8 w-8 rounded-full opacity-60 group-hover:opacity-100"
										>
											<MoreHorizontal className="h-4 w-4" />
										</Button>
									</DropdownMenuTrigger>
									<DropdownMenuContent
										align="end"
										className="font-serif italic"
									>
										<DropdownMenuItem
											onClick={() => openModal(product)}
										>
											<Edit2 className="mr-2 h-3.5 w-3.5" />{" "}
											Edit Piece
										</DropdownMenuItem>
										<DropdownMenuSeparator />
										<DropdownMenuItem
											className="text-destructive"
											onClick={() =>
												confirm(
													"Decommission this piece?",
												) && handleRemove(product.id)
											}
										>
											<Trash2 className="mr-2 h-3.5 w-3.5" />{" "}
											Archive
										</DropdownMenuItem>
									</DropdownMenuContent>
								</DropdownMenu>
							</div>
						</div>
					))}
				</div>
			</ListBody>

			<ProductActionModal
				key={selectedProduct?.id ?? "new-product"}
				isOpen={isModalOpen}
				initialData={selectedProduct}
				onClose={() => {
					setIsModalOpen(false)
					setSelectedProduct(null)
				}}
			/>
		</div>
	)
}
