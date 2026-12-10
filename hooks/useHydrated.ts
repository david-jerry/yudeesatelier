import { useSyncExternalStore } from "react"

const subscribe = () => () => {}

/** False during SSR and hydration, true after. Use before rendering persisted client state. */
export const useHydrated = () =>
	useSyncExternalStore(
		subscribe,
		() => true,
		() => false,
	)
