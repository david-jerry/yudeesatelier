import React from "react"
import type { Metadata } from "next"
import DashboardHeader from "./_components/Header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { createMetadata } from "@/lib/metadata"
import { SessionGate } from "@/components/dashboard/SessionGate"

export const metadata: Metadata = createMetadata({
	title: "Dashboard - Yudees Atelier",
	description:
		"Your personal dashboard to manage your wishlist, orders, and account settings on Yudees Atelier.",
	icons: {
		icon: "/favicon.ico",
	},
})

export default function DashboardLayout({
	children,
}: Readonly<{
	children: React.ReactNode
}>) {
	return (
		<SidebarProvider>
			<AppSidebar />
			{/* The inset fills the screen; only <main> scrolls, so the header stays put. */}
			<SidebarInset className="flex h-svh flex-col overflow-hidden">
				<DashboardHeader />
				<main className="flex flex-1 flex-col overflow-y-auto">
					<div className="page-x mx-auto flex w-full max-w-[1280px] flex-1 flex-col py-8 md:py-12">
						<SessionGate>{children}</SessionGate>
					</div>
				</main>
			</SidebarInset>
		</SidebarProvider>
	)
}
