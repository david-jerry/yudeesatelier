"use client"

import type { ReactNode } from "react"
import { Toggle } from "@/components/ui/toggle"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

type ToolbarButtonProps = {
	label: string
	shortcut?: string
	active?: boolean
	disabled?: boolean
	onClick: () => void
	children: ReactNode
}

/** One square toolbar control with a tooltip; pressed state mirrors the selection. */
export const ToolbarButton = ({ label, shortcut, active = false, disabled, onClick, children }: ToolbarButtonProps) => (
	<Tooltip>
		<TooltipTrigger asChild>
			<Toggle
				size="sm"
				pressed={active}
				disabled={disabled}
				onPressedChange={onClick}
				aria-label={label}
				className="size-8 rounded-none p-0"
			>
				{children}
			</Toggle>
		</TooltipTrigger>
		<TooltipContent side="bottom">
			{label}
			{shortcut ? <span className="ml-2 font-mono text-[10px] opacity-70">{shortcut}</span> : null}
		</TooltipContent>
	</Tooltip>
)
