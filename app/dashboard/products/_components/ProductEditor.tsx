"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ArrowLeft } from "lucide-react"
import { toast } from "sonner"

import { fullProductInsertSchema, type FullProduct, type FullProductInsertValues } from "@/db/models/product"
import { createFullProduct, getTagsAction, updateFullProduct } from "@/actions/products"
import { useImageUpload } from "@/hooks/useImageUpload"
import { ActionError, unwrap } from "@/lib/unwrap"
import { queryKeys } from "@/lib/query-keys"
import { ProductForm } from "./ProductForm"

const NEW_PRODUCT: FullProductInsertValues = {
	name: "",
	slug: "",
	description: "",
	basePrice: "0.00",
	stock: 1,
	featured: false,
	sizeVariants: [{ size: "M", extraAmount: "0.00", measurements: [] }],
}

const toFormValues = (product: FullProduct): FullProductInsertValues => ({
	name: product.name,
	slug: product.slug,
	description: product.description || "",
	basePrice: product.basePrice,
	stock: product.stock,
	featured: product.featured,
	tagId: product.tagId || undefined,
	sizeVariants:
		product.sizeVariants?.map((v) => ({
			id: v.id,
			size: v.size,
			extraAmount: v.extraAmount,
			measurements: v.measurements?.map((m) => ({ id: m.id, key: m.key, value: m.value, unit: m.unit })) || [],
		})) || [],
})

/** Warn before the tab closes or reloads while the form has unsaved changes. */
const useLeaveGuard = (active: boolean) => {
	React.useEffect(() => {
		if (!active) return
		const warn = (event: BeforeUnloadEvent) => event.preventDefault()
		window.addEventListener("beforeunload", warn)
		return () => window.removeEventListener("beforeunload", warn)
	}, [active])
}

type ProductEditorProps = {
	/** The product being edited; omit to create a new one. */
	product?: FullProduct
}

/** Full-page product form for creating and editing. Returns to the list after saving. */
export function ProductEditor({ product }: ProductEditorProps) {
	const router = useRouter()
	const queryClient = useQueryClient()
	const { uploadAll, progress } = useImageUpload()
	const [files, setFiles] = React.useState<File[]>([])
	const [imagesToDelete, setImagesToDelete] = React.useState<string[]>([])

	const { data: tags = [] } = useQuery({
		queryKey: queryKeys.dashboard.products.tags,
		queryFn: async () => unwrap(await getTagsAction()) ?? [],
	})

	const form = useForm<FullProductInsertValues>({
		resolver: zodResolver(fullProductInsertSchema),
		defaultValues: product ? toFormValues(product) : NEW_PRODUCT,
	})

	const { mutate, isPending, isSuccess } = useMutation({
		mutationKey: ["products", "save", product?.id ?? "new"],
		mutationFn: async (values: FullProductInsertValues) => {
			// Photos go straight to Cloudinary; the action only receives their URLs.
			const images = await uploadAll(files)
			const response = product
				? await updateFullProduct({ ...values, id: product.id }, images, imagesToDelete)
				: await createFullProduct(values, images)
			if (!response.success) throw new ActionError(response.message, response.error_code)
			return response.message
		},
		onSuccess: (message) => {
			toast.success(message)
			queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.products.all })
			queryClient.invalidateQueries({ queryKey: ["shop"] })
			router.push("/dashboard/products")
		},
		onError: (error) => toast.error(error.message),
	})

	const dirty = form.formState.isDirty || files.length > 0 || imagesToDelete.length > 0
	useLeaveGuard(dirty && !isSuccess)

	return (
		<div className="mx-auto max-w-3xl space-y-10">
			<header className="space-y-4 border-b border-border pb-8">
				<Link
					href="/dashboard/products"
					className="label inline-flex items-center gap-2 hover:text-foreground"
				>
					<ArrowLeft className="size-3.5" strokeWidth={1.5} aria-hidden />
					Products
				</Link>
				<h1 className="display text-5xl md:text-6xl">{product ? product.name : "New product"}</h1>
			</header>

			<ProductForm
				form={form}
				onSubmit={(values) => mutate(values)}
				isPending={isPending || isSuccess}
				uploadProgress={progress}
				files={files}
				setFiles={setFiles}
				existingImages={product?.images?.filter((image) => !imagesToDelete.includes(image.urlId))}
				availableTags={tags}
				onDeleteExistingImage={(urlId) => setImagesToDelete((prev) => [...prev, urlId])}
			/>
		</div>
	)
}
