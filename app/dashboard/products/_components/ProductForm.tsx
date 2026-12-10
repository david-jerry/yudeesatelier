"use client"

import { toast } from "sonner"
import { checkImageFile } from "@/lib/upload-image"

import * as React from "react"
import { useFieldArray, UseFormReturn, Controller } from "react-hook-form"
import {
	Plus,
	X,
	ImageIcon,
	Upload,
	Trash2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import {
	Field,
	FieldGroup,
	FieldLabel,
	FieldError,
} from "@/components/ui/field"
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select"
import { RichTextEditor } from "@/components/editor/RichTextEditor"
import { FullProductInsertValues } from "@/db/models/product"
import { MeasurementsArray } from "./MeasurementsArray"
import { cn } from "@/lib/utils"
import Image from "next/image"
import { SectionHeading } from "@/components/dashboard/SectionHeading"

const LABEL = "font-mono text-[11px] font-normal uppercase tracking-[0.08em] text-muted-foreground"
const INPUT =
	"h-11 rounded-none border-input bg-transparent shadow-none focus-visible:border-primary focus-visible:ring-0 dark:bg-transparent"

const SIZE_OPTIONS = [
	{ label: "Extra Small", value: "XS" },
	{ label: "Small", value: "S" },
	{ label: "Medium", value: "M" },
	{ label: "Large", value: "L" },
	{ label: "Extra Large", value: "XL" },
	{ label: "Double XL", value: "XXL" },
	{ label: "One Size", value: "OS" },
]

interface ProductFormProps {
	form: UseFormReturn<FullProductInsertValues>
	onSubmit: (values: FullProductInsertValues) => void
	isPending: boolean
	/** 0–1 while photos upload, null otherwise. */
	uploadProgress?: number | null
	files: File[]
	setFiles: React.Dispatch<React.SetStateAction<File[]>>
	existingImages?: { url: string; urlId: string }[]
	onDeleteExistingImage: (urlId: string) => void
	availableTags?: { name: string; slug: string }[]
}

export function ProductForm({
	form,
	onSubmit,
	isPending,
	uploadProgress = null,
	files,
	setFiles,
	existingImages = [],
	onDeleteExistingImage,
	availableTags = [],
}: ProductFormProps) {
	const { fields, append, remove } = useFieldArray({
		control: form.control,
		name: "sizeVariants",
	})

	const [isCreatingNewTag, setIsCreatingNewTag] = React.useState(false)
	const [newTagName, setNewTagName] = React.useState("")

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const picked = Array.from(e.target.files ?? [])
		e.target.value = "" // let the same file be picked again after removing it
		const rejected = picked.map(checkImageFile).filter((problem): problem is string => Boolean(problem))
		rejected.forEach((problem) => toast.error(problem))
		const accepted = picked.filter((file) => !checkImageFile(file))
		if (accepted.length > 0) setFiles((prev) => [...prev, ...accepted])
	}

	// One object URL per file, revoked when the file list changes or the form closes.
	const previews = React.useMemo(() => files.map((file) => URL.createObjectURL(file)), [files])
	React.useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews])

	const handleCreateTag = () => {
		if (!newTagName) return
		const slug = newTagName.toLowerCase().replace(/[^a-z0-9]+/g, "-")
		form.setValue("tagId", slug, { shouldDirty: true })
		setIsCreatingNewTag(false)
		setNewTagName("")
	}

	return (
		<form
			id="product-action-form"
			onSubmit={form.handleSubmit(onSubmit)}
			className="space-y-12 pb-6"
		>
			{/* --- Photos --- */}
			<section className="space-y-4">
				<SectionHeading
					title="Photos"
					action={
						<label className="inline-flex h-9 cursor-pointer items-center gap-2 border border-border px-3 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors focus-within:border-primary hover:border-foreground">
							<Upload aria-hidden className="size-3.5" strokeWidth={1.5} />
							Add photos
							<input
								type="file"
								multiple
								className="sr-only"
								onChange={handleFileChange}
								accept="image/jpeg,image/png,image/webp,image/avif"
							/>
						</label>
					}
				/>

				<div className="grid grid-cols-3 gap-3 md:grid-cols-4">
					{/* Existing Images (Cloudinary) */}
					{existingImages.map((img) => (
						<div key={img.urlId} className="group relative aspect-4/5 overflow-hidden bg-muted">
							<Image src={img.url} alt="Product photo" fill sizes="160px" className="object-cover" />
							<Button
								type="button"
								size="icon"
								aria-label="Remove photo"
								className="absolute right-1.5 top-1.5 size-8 rounded-none bg-background/90 text-foreground hover:bg-destructive hover:text-white"
								onClick={() => onDeleteExistingImage(img.urlId)}
							>
								<Trash2 className="size-3.5" strokeWidth={1.5} />
							</Button>
						</div>
					))}

					{/* New Files (Local Preview) */}
					{files.map((file, idx) => (
						<div key={idx} className="relative aspect-4/5 overflow-hidden border border-dashed border-primary bg-accent">
							<Image src={previews[idx]} alt="New photo" fill sizes="160px" className="object-cover opacity-70" />
							<Button
								type="button"
								size="icon"
								aria-label="Remove new photo"
								className="absolute right-1.5 top-1.5 size-8 rounded-none bg-background/90 text-foreground hover:bg-destructive hover:text-white"
								onClick={() => setFiles(files.filter((_, i) => i !== idx))}
							>
								<X className="size-3.5" strokeWidth={1.5} />
							</Button>
							<span className="absolute bottom-1.5 left-1.5 bg-primary px-1.5 py-1 font-mono text-[10px] uppercase leading-none tracking-[0.08em] text-primary-foreground">
								New
							</span>
						</div>
					))}

					{/* Placeholder Slot */}
					{files.length === 0 && existingImages.length === 0 && (
						<div className="col-span-full flex h-36 flex-col items-center justify-center gap-2 border border-dashed border-border bg-muted/40 text-muted-foreground">
							<ImageIcon aria-hidden className="size-5" strokeWidth={1.5} />
							<span className="label">No photos yet</span>
						</div>
					)}
				</div>
			</section>

			{/* --- Details --- */}
			<FieldGroup className="gap-6">
				<SectionHeading
					title="Details"
					action={
						<Controller
							name="featured"
							control={form.control}
							render={({ field }) => (
								<div className="flex items-center gap-2">
									<Checkbox
										id="featured"
										checked={field.value}
										onCheckedChange={field.onChange}
										className="rounded-none border-input data-[state=checked]:border-primary data-[state=checked]:bg-primary"
									/>
									<label htmlFor="featured" className={cn(LABEL, "cursor-pointer text-foreground")}>
										Featured
									</label>
								</div>
							)}
						/>
					}
				/>

				<div className="grid grid-cols-1 gap-6 md:grid-cols-2">
					<Controller
						name="name"
						control={form.control}
						render={({ field: { onChange, ...field }, fieldState }) => (
							<Field data-invalid={fieldState.invalid}>
								<FieldLabel className={LABEL}>Name</FieldLabel>
								<Input
									{...field}
									onChange={(e) => {
										const { name, slug } = formatIdentity(e.target.value)
										onChange(name)
										form.setValue("slug", slug, {
											shouldValidate: true,
										})
									}}
									className={INPUT}
								/>
								<FieldError errors={[fieldState.error]} />
							</Field>
						)}
					/>
					<Controller
						name="slug"
						control={form.control}
						render={({ field }) => (
							<Field>
								<FieldLabel className={LABEL}>URL slug</FieldLabel>
								<Input
									{...field}
									readOnly
									className={cn(INPUT, "bg-muted/60 font-mono text-[12px] text-muted-foreground dark:bg-muted/60")}
								/>
							</Field>
						)}
					/>
				</div>

				<div className="grid grid-cols-1 gap-6 md:grid-cols-3">
					<Controller
						name="basePrice"
						control={form.control}
						render={({ field, fieldState }) => (
							<Field data-invalid={fieldState.invalid}>
								<FieldLabel className={LABEL}>Price (₦)</FieldLabel>
								<Input {...field} placeholder="0.00" inputMode="decimal" className={cn(INPUT, "font-mono")} />
								<FieldError errors={[fieldState.error]} />
							</Field>
						)}
					/>

					<Controller
						name="stock"
						control={form.control}
						render={({ field }) => (
							<Field>
								<FieldLabel className={LABEL}>Stock</FieldLabel>
								<Input
									{...field}
									type="number"
									min={0}
									inputMode="numeric"
									value={field.value ?? 0}
									className={cn(INPUT, "font-mono")}
								/>
							</Field>
						)}
					/>

					<Controller
						name="tagId"
						control={form.control}
						render={({ field }) => (
							<Field>
								<div className="flex items-center justify-between gap-2">
									<FieldLabel className={LABEL}>Collection</FieldLabel>
									<button
										type="button"
										onClick={() => setIsCreatingNewTag(!isCreatingNewTag)}
										className="font-mono text-[10px] uppercase tracking-[0.08em] text-primary underline-offset-4 hover:underline"
									>
										{isCreatingNewTag ? "Choose existing" : "+ New"}
									</button>
								</div>
								{isCreatingNewTag ? (
									<div className="flex gap-2">
										<Input
											placeholder="Collection name"
											aria-label="New collection name"
											value={newTagName}
											onChange={(e) => setNewTagName(e.target.value)}
											className={INPUT}
										/>
										<Button
											type="button"
											onClick={handleCreateTag}
											className="h-11 rounded-none px-4 font-mono text-[11px] uppercase tracking-[0.08em]"
										>
											Add
										</Button>
									</div>
								) : (
									<Select onValueChange={field.onChange} value={field.value}>
										<SelectTrigger className={cn(INPUT, "w-full data-[size=default]:h-11")}>
											<SelectValue placeholder="Choose a collection" />
										</SelectTrigger>
										<SelectContent className="rounded-none">
											{availableTags.map((t) => (
												<SelectItem key={t.slug} value={t.slug} className="rounded-none">
													{t.name}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								)}
							</Field>
						)}
					/>
				</div>

				<Controller
					name="description"
					control={form.control}
					render={({ field, fieldState }) => (
						<Field data-invalid={fieldState.invalid}>
							<FieldLabel htmlFor="product-description" className={LABEL}>
								Description
							</FieldLabel>
							<RichTextEditor
								id="product-description"
								value={field.value ?? ""}
								onChange={field.onChange}
								onBlur={field.onBlur}
								invalid={fieldState.invalid}
								placeholder="Describe the piece: fabric, fit, how it is made…"
							/>
						</Field>
					)}
				/>
			</FieldGroup>

			{/* --- Sizes --- */}
			<section className="space-y-4">
				<SectionHeading
					title="Sizes"
					action={
						<Button
							type="button"
							variant="outline"
							className="h-9 rounded-none px-3 font-mono text-[11px] uppercase tracking-[0.08em]"
							onClick={() =>
								append({
									size: "M",
									extraAmount: "0.00",
									measurements: [],
								})
							}
						>
							<Plus className="size-3.5" strokeWidth={1.5} /> Add size
						</Button>
					}
				/>

				<div className="border-t border-border">
					{fields.map((field, index) => (
						<div key={field.id} className="space-y-6 border-b border-border py-6">
							<div className="flex items-center justify-between">
								<p className="label tabular-nums">Size {String(index + 1).padStart(2, "0")}</p>
								<Button
									type="button"
									variant="ghost"
									size="icon"
									aria-label={`Remove size ${index + 1}`}
									className="size-8 rounded-none text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
									onClick={() => remove(index)}
								>
									<X className="size-3.5" strokeWidth={1.5} />
								</Button>
							</div>

							<div className="grid grid-cols-1 gap-6 md:grid-cols-2">
								<Controller
									name={`sizeVariants.${index}.size`}
									control={form.control}
									render={({ field }) => (
										<Field>
											<FieldLabel className={LABEL}>Size</FieldLabel>
											<Select onValueChange={field.onChange} value={field.value}>
												<SelectTrigger className={cn(INPUT, "w-full data-[size=default]:h-11")}>
													<SelectValue />
												</SelectTrigger>
												<SelectContent className="rounded-none">
													{SIZE_OPTIONS.map((opt) => (
														<SelectItem key={opt.value} value={opt.value} className="rounded-none">
															{opt.label}
														</SelectItem>
													))}
												</SelectContent>
											</Select>
										</Field>
									)}
								/>
								<Controller
									name={`sizeVariants.${index}.extraAmount`}
									control={form.control}
									render={({ field }) => (
										<Field>
											<FieldLabel className={LABEL}>Extra cost (₦, optional)</FieldLabel>
											<Input {...field} inputMode="decimal" className={cn(INPUT, "font-mono")} placeholder="0.00" />
										</Field>
									)}
								/>
							</div>

							{/* Nested Measurements */}
							<MeasurementsArray nestIndex={index} control={form.control} />
						</div>
					))}
				</div>
			</section>

			<Button
				type="submit"
				disabled={isPending || uploadProgress !== null}
				className="h-13 w-full rounded-none font-mono text-[12px] uppercase tracking-[0.12em]"
			>
				{uploadProgress !== null
					? `Uploading photos ${Math.round(uploadProgress * 100)}%`
					: isPending
						? "Saving"
						: "Save product"}
			</Button>
		</form>
	)
}

const formatIdentity = (value: string) => {
	const name = value
		.split(" ")
		.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
		.join(" ")
	const slug = value
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/(^-|-$)+/g, "")
	return { name, slug }
}
