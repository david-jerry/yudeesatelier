/** Dashboard destinations, shared by the sidebar and the overview page. */
export type DashboardLink = {
	title: string
	url: string
	/** Who may open it; mirrors the check on each page. */
	access: "everyone" | "staff" | "admin"
}

export const ACCOUNT_LINKS: DashboardLink[] = [
	{ title: "Overview", url: "/dashboard", access: "everyone" },
	{ title: "Orders", url: "/dashboard/history", access: "everyone" },
	{ title: "Saved", url: "/dashboard/wishlist", access: "everyone" },
	{ title: "Profile", url: "/dashboard/profile", access: "everyone" },
]

export const STUDIO_LINKS: DashboardLink[] = [
	{ title: "Products", url: "/dashboard/products", access: "admin" },
	{ title: "Reviews", url: "/dashboard/reviews", access: "staff" },
	{ title: "Requests", url: "/dashboard/requests", access: "staff" },
	{ title: "Users", url: "/dashboard/users", access: "admin" },
]

export const canOpen = (link: DashboardLink, role: { isAdmin: boolean; isStaff: boolean }) =>
	link.access === "everyone" || (link.access === "admin" ? role.isAdmin : role.isStaff)
