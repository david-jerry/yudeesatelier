"use client"

import { useFieldArray, Control, Controller } from "react-hook-form"
import { Trash2, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FullProductInsertValues } from "@/db/models/product"
import { cn } from "@/lib/utils"

const CONTROL =
	"h-9 rounded-none border-input bg-transparent text-[13px] shadow-none focus-visible:border-primary focus-visible:ring-0 dark:bg-transparent"

export function MeasurementsArray({
	nestIndex,
	control,
}: {
	nestIndex: number
	control: Control<FullProductInsertValues>
}) {
	const { fields, append, remove } = useFieldArray({
		control,
		name: `sizeVariants.${nestIndex}.measurements` as const,
	})

	return (
		<div className="space-y-3 border-l-2 border-accent pl-4">
			<div className="flex items-center justify-between">
				<p className="label">Measurements</p>
				<button
					type="button"
					onClick={() => append({ key: "", value: "0.00", unit: "cm" })}
					className="inline-flex h-8 items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-primary underline-offset-4 hover:underline"
				>
					<Plus aria-hidden className="size-3" strokeWidth={1.5} /> Add measurement
				</button>
			</div>

			{fields.length === 0 && (
				<p className="text-[13px] text-muted-foreground">No measurements for this size yet.</p>
			)}

			<div className="space-y-2">
				{fields.map((field, mIndex) => (
					<div key={field.id} className="flex items-center gap-2">
						<Controller
							control={control}
							name={`sizeVariants.${nestIndex}.measurements.${mIndex}.key`}
							render={({ field }) => (
								<Input
									{...field}
									aria-label="Measurement name"
									placeholder="e.g. Chest"
									className={cn(CONTROL, "min-w-0 flex-1")}
								/>
							)}
						/>
						<Controller
							control={control}
							name={`sizeVariants.${nestIndex}.measurements.${mIndex}.value`}
							render={({ field }) => (
								<Input
									{...field}
									aria-label="Measurement value"
									inputMode="decimal"
									placeholder="0.00"
									className={cn(CONTROL, "w-24 font-mono")}
								/>
							)}
						/>
						<Controller
							control={control}
							name={`sizeVariants.${nestIndex}.measurements.${mIndex}.unit`}
							render={({ field }) => (
								<select
									{...field}
									aria-label="Unit"
									className={cn(CONTROL, "w-16 border bg-background px-2 font-mono outline-none")}
								>
									<option value="cm">cm</option>
									<option value="in">in</option>
								</select>
							)}
						/>
						<Button
							type="button"
							variant="ghost"
							size="icon"
							aria-label="Remove measurement"
							onClick={() => remove(mIndex)}
							className="size-9 shrink-0 rounded-none text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
						>
							<Trash2 className="size-3.5" strokeWidth={1.5} />
						</Button>
					</div>
				))}
			</div>
		</div>
	)
}
