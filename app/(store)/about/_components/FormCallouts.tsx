import { cn } from "@/lib/utils"

/**
 * Where each measurement sits on the dress form, as a share of the canvas height.
 * Derived from the scene's "full" framing (camera 9.2 away, 30° field of view, so
 * one world unit is ~20cqh): `top` is the body line, `reach` its half-width plus air.
 */
const CALLOUTS = [
	{ step: "01", name: "Bust", note: "Measured", top: 26.5, reach: 14 },
	{ step: "02", name: "Waist", note: "Pinned on the form", top: 41.5, reach: 10 },
	{ step: "03", name: "Hip", note: "Cut by hand", top: 57.5, reach: 14 },
] as const

type FormCalloutsProps = { className?: string }

/**
 * Tailor's measurement lines laid over the 3D dress form. Must sit inside a
 * `@container` box with the same height as the canvas, so `cqh` matches the scene.
 * Notes are hidden from assistive tech on phones too (display: none), matching sight.
 */
export const FormCallouts = ({ className }: FormCalloutsProps) => (
	<ol aria-label="How a piece begins" className={cn("pointer-events-none absolute inset-0", className)}>
		{CALLOUTS.map((item) => (
			<li
				key={item.name}
				data-callout
				className="absolute right-0 flex -translate-y-1/2 items-center gap-2 @md:gap-3"
				style={{ top: `${item.top}%`, left: `calc(50% + ${item.reach}cqh)` }}
			>
				<span aria-hidden className="size-1.5 shrink-0 rounded-full bg-primary" />
				<span aria-hidden className="h-px min-w-3 flex-1 bg-paper/30" />
				<span className="flex shrink-0 flex-col gap-1.5 text-right">
					{/* Narrow boxes (phones) have room for the body part only. */}
					<span className="label text-paper @md:text-paper/55">
						<span className="hidden @md:inline">{item.step} · </span>
						{item.name}
					</span>
					<span className="hidden font-heading text-base text-paper @md:block">{item.note}</span>
				</span>
			</li>
		))}
	</ol>
)
