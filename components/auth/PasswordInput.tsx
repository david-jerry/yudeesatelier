"use client"

import { useState, type ComponentProps } from "react"
import { IconEye, IconEyeOff } from "@tabler/icons-react"
import { cn } from "@/lib/utils"
import { AuthInput } from "./AuthInput"

type PasswordInputProps = Omit<ComponentProps<typeof AuthInput>, "type">

/** Auth input with a show / hide toggle. */
export const PasswordInput = ({ className, ...props }: PasswordInputProps) => {
	const [revealed, setRevealed] = useState(false)

	return (
		<div className="relative">
			<AuthInput
				type={revealed ? "text" : "password"}
				className={cn("pr-10", className)}
				{...props}
			/>
			<button
				type="button"
				onClick={() => setRevealed((value) => !value)}
				aria-label={revealed ? "Hide password" : "Show password"}
				aria-pressed={revealed}
				className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
			>
				{revealed ? <IconEyeOff size={16} /> : <IconEye size={16} />}
			</button>
		</div>
	)
}
