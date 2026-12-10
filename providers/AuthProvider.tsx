"use client"

import { type ReactNode, useEffect } from "react"
import { toast } from "sonner"
import type { User } from "@/db/models/user"
import { useAuthStore } from "@/hooks/useZustand"
import { authClient } from "@/lib/authClient"

/**
 * Mirrors the better-auth session into the auth store. It never blocks rendering:
 * public pages must reach the browser (and crawlers) as full HTML. Signed-in areas wait
 * for the session with <SessionGate>; the proxy already keeps signed-out visitors out of
 * /dashboard, and every server action checks the session itself.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
	const setUser = useAuthStore((state) => state.setUser)
	const { data, isPending } = authClient.useSession()
	const sessionUser = (data?.user as User | undefined) ?? null

	useEffect(() => {
		if (isPending) return
		if (sessionUser?.isBanned) {
			toast.info("Your account has been suspended, so you've been signed out.")
			void authClient.signOut()
			setUser(null)
			return
		}
		setUser(
			sessionUser
				? {
						...sessionUser,
						image: sessionUser.image ?? null,
						imagePublicId: sessionUser.imagePublicId ?? null,
						subscribed: sessionUser.subscribed ?? null,
						isAdmin: sessionUser.isAdmin ?? null,
						isStaff: sessionUser.isStaff ?? null,
					}
				: null,
		)
	}, [isPending, sessionUser, setUser])

	return <>{children}</>
}
