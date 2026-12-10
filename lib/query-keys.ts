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
		detail: (orderId: string) => ["orders", "detail", orderId] as const,
	},
	wishlist: { all: ["wishlist"] as const },
	reviews: { all: ["reviews"] as const },
	requests: { all: ["requests"] as const },
	users: { all: ["users"] as const },
	analytics: { dashboard: ["analytics", "dashboard"] as const },
	/** The signed-in user's own account data. */
	account: {
		security: ["account", "security"] as const,
	},
	/** Back-office lists. `all` is the prefix to invalidate; `list` adds the search term. */
	dashboard: {
		products: {
			all: ["products_list"] as const,
			list: (search: string) => ["products_list", search] as const,
			detail: (id: string) => ["products_list", "detail", id] as const,
			tags: ["tags_list"] as const,
		},
		users: {
			all: ["admin_users"] as const,
			list: (search: string) => ["admin_users", search] as const,
			detail: (id: string) => ["admin_users", "detail", id] as const,
		},
		reviews: {
			all: ["admin_reviews"] as const,
			list: (search: string) => ["admin_reviews", search] as const,
			detail: (id: string) => ["admin_reviews", "detail", id] as const,
		},
		requests: {
			all: ["admin_bulk_requests"] as const,
			list: (search: string) => ["admin_bulk_requests", search] as const,
			detail: (id: string) => ["admin_bulk_requests", "detail", id] as const,
		},
	},
} as const
