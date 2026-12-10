"use client"

import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

type FormInputProps<T extends FieldValues> = {
	control: Control<T>
	name: FieldPath<T>
	label: string
	type?: string
	autoComplete?: string
	placeholder?: string
	className?: string
}

/** react-hook-form Controller + shadcn Field, in the underlined atelier style. */
export const FormInput = <T extends FieldValues>({
	control,
	name,
	label,
	type = "text",
	autoComplete,
	placeholder,
	className,
}: FormInputProps<T>) => (
	<Controller
		control={control}
		name={name}
		render={({ field, fieldState }) => (
			<Field data-invalid={fieldState.invalid} className={cn("gap-1.5", className)}>
				<FieldLabel htmlFor={field.name} className="label">
					{label}
				</FieldLabel>
				<Input
					{...field}
					value={field.value ?? ""}
					id={field.name}
					type={type}
					autoComplete={autoComplete}
					placeholder={placeholder}
					aria-invalid={fieldState.invalid}
					className="h-11 rounded-none border-x-0 border-t-0 bg-transparent px-0 text-[15px] shadow-none focus-visible:border-foreground focus-visible:ring-0"
				/>
				{fieldState.error ? <FieldError errors={[fieldState.error]} /> : null}
			</Field>
		)}
	/>
)
