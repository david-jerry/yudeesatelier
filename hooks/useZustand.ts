import type { CartLine } from "@/types/store";
import type { Kobo } from "@/lib/money";
import { MAX_LINE_QUANTITY } from "@/lib/validation/checkout";
import type { User } from "@/db/models/user";
import { create } from "zustand";
import { persist } from 'zustand/middleware'

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isBanned: boolean;
    isInitialized: boolean;
    setUser: (user: User | null) => void;
    setInitialized: (status: boolean) => void;
    logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    isAuthenticated: false,
    isBanned: false,
    isInitialized: false,
    setUser: (user) => set({
        user,
        isAuthenticated: !!user,
        isInitialized: true
    }),
    setInitialized: (status) => set({ isInitialized: status }),
    logout: () => set({ user: null, isAuthenticated: false, isBanned: false }),
}));


/* ─── Bag (cart) ───────────────────────────────────────────────────────────
 * Client-only state. Prices here are for display; the server re-prices every line
 * at checkout (README: "How payments stay correct", §1).
 */
type BagState = {
	lines: CartLine[]
	isOpen: boolean
	add: (line: Omit<CartLine, "quantity">, quantity?: number) => void
	setQuantity: (variantId: string, quantity: number) => void
	remove: (variantId: string) => void
	clear: () => void
	setOpen: (open: boolean) => void
}

const clampQuantity = (quantity: number) =>
	Math.max(1, Math.min(MAX_LINE_QUANTITY, Math.floor(quantity)))

export const useCartStore = create<BagState>()(
	persist(
		(set) => ({
			lines: [],
			isOpen: false,
			add: (line, quantity = 1) =>
				set((state) => {
					const existing = state.lines.find((l) => l.variantId === line.variantId)
					if (!existing) {
						return { lines: [...state.lines, { ...line, quantity: clampQuantity(quantity) }] }
					}
					return {
						lines: state.lines.map((l) =>
							l.variantId === line.variantId
								? { ...l, ...line, quantity: clampQuantity(l.quantity + quantity) }
								: l,
						),
					}
				}),
			setQuantity: (variantId, quantity) =>
				set((state) => ({
					lines: state.lines.map((l) =>
						l.variantId === variantId ? { ...l, quantity: clampQuantity(quantity) } : l,
					),
				})),
			remove: (variantId) =>
				set((state) => ({ lines: state.lines.filter((l) => l.variantId !== variantId) })),
			clear: () => set({ lines: [] }),
			setOpen: (isOpen) => set({ isOpen }),
		}),
		{
			name: "ya-bag",
			version: 2,
			partialize: (state) => ({ lines: state.lines }),
		},
	),
)

export const selectBagCount = (state: BagState) =>
	state.lines.reduce((sum, line) => sum + line.quantity, 0)

export const selectBagSubtotal = (state: BagState): Kobo =>
	state.lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0)

/* ─── Background music ─────────────────────────────────────────────────────── */
type MusicState = {
	/** On by default (client request); the visitor turns it off from the header or menu. */
	enabled: boolean
	setEnabled: (enabled: boolean) => void
}

export const useMusicStore = create<MusicState>()(
	persist(
		(set) => ({
			enabled: true,
			setEnabled: (enabled) => set({ enabled }),
		}),
		{
			name: "ya-sound",
			// v0 defaulted to off and saved "off" whenever autoplay was blocked; start everyone
			// on the new default once, then respect their choice.
			version: 1,
			migrate: () => ({ enabled: true }) as MusicState,
		},
	),
)
