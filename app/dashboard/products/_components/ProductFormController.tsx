"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query"
import { toast } from "sonner"

import {
	FullProductInsertValues,
	fullProductInsertSchema,
	type FullProduct,
} from "@/db/models/product"
import {
	createFullProduct,
	updateFullProduct,
	getTagsAction,
} from "@/actions/products"
import { ResponsiveModal } from "@/components/common/ResponsiveModal"
import { ProductForm } from "./ProductForm"
import { useImageUpload } from "@/hooks/useImageUpload"
import { unwrap } from "@/lib/unwrap"
import { queryKeys } from "@/lib/query-keys"


export type ProductModalProps = {
	/**
	 * The product data to populate the form for editing.
	 * If null or omitted, the modal defaults to "Create" mode.
	 */
	initialData?: FullProduct | null
	/**
	 * Callback triggered when the modal is closed.
	 */
	onClose?: () => void
	/**
	 * Optional external control for the modal's open state.
	 */
	isOpen?: boolean
}

export function ProductActionModal({
	initialData,
	onClose,
	isOpen: externalOpen,
}: ProductModalProps) {
	const [isOpen, setIsOpen] = React.useState(externalOpen ?? !!initialData)
	const [files, setFiles] = React.useState<File[]>([])
	const [imagesToDelete, setImagesToDelete] = React.useState<string[]>([])

	const queryClient = useQueryClient()
	const { uploadAll, progress } = useImageUpload()

	// Sync external open state
	React.useEffect(() => {
		if (externalOpen !== undefined) setIsOpen(externalOpen)
	}, [externalOpen])

	// Fetch existing tags for the dropdown
	const { data: tagsRes } = useQuery({
		queryKey: ["tags_list"],
		queryFn: async () => await getTagsAction(),
	})

	const defaultValues: Partial<FullProductInsertValues> =
		React.useMemo(() => {
			if (initialData) {
				return {
					name: initialData.name,
					slug: initialData.slug,
					description: initialData.description || "",
					basePrice: initialData.basePrice,
					stock: initialData.stock,
					featured: initialData.featured,
					tagId: initialData.tagId || undefined,
					sizeVariants:
						initialData.sizeVariants?.map((v) => ({
							id: v.id,
							size: v.size,
							extraAmount: v.extraAmount,
							measurements:
								v.measurements?.map((m) => ({
									id: m.id,
									key: m.key,
									value: m.value,
									unit: m.unit,
								})) || [],
						})) || [],
				}
			}
			return {
				name: "",
				slug: "",
				basePrice: "0.00",
				stock: 1,
				featured: false,
				sizeVariants: [
					{ size: "M", extraAmount: "0.00", measurements: [] },
				],
			}
		}, [initialData])

	const form = useForm<FullProductInsertValues>({
		resolver: zodResolver(fullProductInsertSchema),
		defaultValues,
	})

	const { mutate, isPending } = useMutation({
		mutationKey: ["products", "save"],
		mutationFn: async (values: FullProductInsertValues) => {
			// Photos go straight to Cloudinary; the action only receives their URLs.
			const images = await uploadAll(files)
			if (initialData?.id) {
				const response = await updateFullProduct({ ...values, id: initialData.id }, images, imagesToDelete)
				unwrap(response)
				return { message: response.message }
			}
			const response = await createFullProduct(values, images)
			unwrap(response)
			return { message: response.message }
		},
		onSuccess: ({ message }) => {
			toast.success(message)
			queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.products.all })
			queryClient.invalidateQueries({ queryKey: ["tags_list"] })
			queryClient.invalidateQueries({ queryKey: ["shop"] })
			handleClose()
		},
		onError: (error) => toast.error(error.message),
	})

	const handleClose = () => {
		setIsOpen(false)
		form.reset(defaultValues)
		setFiles([])
		setImagesToDelete([])
		onClose?.()
	}

	return (
		<ResponsiveModal
			open={isOpen}
			onOpenChange={(open) => !open && handleClose()}
			title={initialData ? "Edit Atelier Piece" : "Create New Piece"}
			size="xl"
			formResolver={form}
		>
			<ProductForm
				form={form}
				onSubmit={(values) => mutate(values)}
				isPending={isPending}
				uploadProgress={progress}
				files={files}
				setFiles={setFiles}
				existingImages={initialData?.images?.filter((image) => !imagesToDelete.includes(image.urlId))}
				availableTags={tagsRes?.data || []}
				onDeleteExistingImage={(urlId) =>
					setImagesToDelete((p) => [...p, urlId])
				}
			/>
		</ResponsiveModal>
	)
}
