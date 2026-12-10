"use client"

import type { ReactNode } from "react"
import { Loader2 } from "lucide-react"
import { useAuthStore } from "@/hooks/useZustand"

/** Holds signed-in screens until the session has loaded, so they never flash as signed out. */
export const SessionGate = ({ children }: { children: ReactNode }) => {
	const isInitialized = useAuthStore((state) => state.isInitialized)
	if (isInitialized) return <>{children}</>
	return (
		<div className="flex flex-1 items-center justify-center" role="status" aria-live="polite">
			<Loader2 className="size-6 animate-spin text-muted-foreground" aria-hidden />
			<span className="sr-only">Loading your account</span>
		</div>
	)
}
