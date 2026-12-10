/** Dashboard destinations, shared by the sidebar and the overview page. */
export type DashboardLink = {
	title: string
	url: string
	description: string
	/** Who may open it; mirrors the check on each page. */
	access: "everyone" | "staff" | "admin"
}

export const ACCOUNT_LINKS: DashboardLink[] = [
	{ title: "Overview", url: "/dashboard", description: "Your account at a glance.", access: "everyone" },
	{ title: "Orders", url: "/dashboard/history", description: "Track and review what you have ordered.", access: "everyone" },
	{ title: "Saved", url: "/dashboard/wishlist", description: "Pieces you have saved for later.", access: "everyone" },
	{ title: "Profile", url: "/dashboard/profile", description: "Your name, sign-in methods and devices.", access: "everyone" },
]

export const STUDIO_LINKS: DashboardLink[] = [
	{ title: "Products", url: "/dashboard/products", description: "Add, edit and remove pieces in the shop.", access: "admin" },
	{ title: "Reviews", url: "/dashboard/reviews", description: "Approve or hide customer reviews.", access: "staff" },
	{ title: "Requests", url: "/dashboard/requests", description: "Bulk and custom order requests.", access: "staff" },
	{ title: "Users", url: "/dashboard/users", description: "Accounts, roles and access.", access: "admin" },
]

export const canOpen = (link: DashboardLink, role: { isAdmin: boolean; isStaff: boolean }) =>
	link.access === "everyone" || (link.access === "admin" ? role.isAdmin : role.isStaff)
