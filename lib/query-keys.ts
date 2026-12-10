import type { ShopQuery } from "@/lib/validation/shop"

/** Every TanStack Query key in the app. Never inline a key array elsewhere. */
export const queryKeys = {
	shop: {
		all: ["shop"] as const,
		list: (query: Omit<ShopQuery, "cursor">) => ["shop", "list", query] as const,
		facets: () => ["shop", "facets"] as const,
		product: (slug: string) => ["shop", "product", slug] as const,
		related: (slug: string) => ["shop", "related", slug] as const,
		newIn: () => ["shop", "new-in"] as const,
	},
	checkout: {
		confirm: (reference: string) => ["checkout", "confirm", reference] as const,
	},
	orders: {
		all: ["orders"] as const,
		list: (scope: "admin" | "user", filters: Record<string, unknown>) =>
			["orders", scope, filters] as const,
	},
	wishlist: { all: ["wishlist"] as const },
	reviews: { all: ["reviews"] as const },
	requests: { all: ["requests"] as const },
	users: { all: ["users"] as const },
	analytics: { dashboard: ["analytics", "dashboard"] as const },
} as const
