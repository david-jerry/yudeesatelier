import type { Metadata, Viewport } from "next"
import { Bebas_Neue, Geist_Mono, Inter, Wix_Madefor_Display } from "next/font/google"
import { ThemeProvider } from "next-themes"
import { TooltipProvider } from "@/components/ui/tooltip"
import TanstackProviders from "@/providers/QueryProvider"
import { createMetadata } from "@/lib/metadata"
import { BRAND } from "@/content/brand"
import LocalToaster from "@/components/common/LocalToaster"
import { AuthProvider } from "@/providers/AuthProvider"

import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" })
const bebas = Bebas_Neue({ subsets: ["latin"], weight: "400", variable: "--font-bebas", display: "swap" })
const wix = Wix_Madefor_Display({
	subsets: ["latin"],
	weight: ["500", "600"],
	variable: "--font-wix",
	display: "swap",
})
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" })

export const metadata: Metadata = createMetadata({
	title: BRAND.name,
	description: BRAND.description,
	applicationName: BRAND.name,
	keywords: [...BRAND.keywords],
	category: "fashion",
	alternates: { types: { "text/markdown": "/llms.txt" } },
})

export const viewport: Viewport = {
	themeColor: "#0b0b0b",
}

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode
}>) {
	return (
		<html
			lang="en"
			suppressHydrationWarning
			className={`${inter.variable} ${bebas.variable} ${wix.variable} ${geistMono.variable}`}
		>
			<body className="antialiased">
				<AuthProvider>
					<ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
						<TanstackProviders>
							<TooltipProvider>
								{children}
								<LocalToaster />
							</TooltipProvider>
						</TanstackProviders>
					</ThemeProvider>
				</AuthProvider>
			</body>
		</html>
	)
}
