"use client"

import { useHydrated } from "@/hooks/useHydrated"
import { useMusicStore } from "@/hooks/useZustand"
import { cn } from "@/lib/utils"

/** Header music switch: four equaliser bars that move while music is on. */
export const SoundToggle = ({ className }: { className?: string }) => {
	const hydrated = useHydrated()
	const { enabled, setEnabled } = useMusicStore()
	const on = hydrated && enabled
	return (
		<button
			data-sound-control=""
			type="button"
			onClick={() => setEnabled(!enabled)}
			aria-pressed={on}
			aria-label={on ? "Turn music off" : "Turn music on"}
			title={on ? "Music on" : "Music off"}
			className={cn("grid size-9 place-items-center", className)}
		>
			<span aria-hidden className="flex h-3.5 items-end gap-[2px]">
				{[0, 1, 2, 3].map((bar) => (
					<span
						key={bar}
						className={cn(
							"w-[2px] origin-bottom bg-current transition-transform",
							on ? "animate-[eq_0.9s_ease-in-out_infinite]" : "scale-y-[0.3]",
						)}
						style={{ height: "100%", animationDelay: `${bar * 0.15}s` }}
					/>
				))}
			</span>
		</button>
	)
}
