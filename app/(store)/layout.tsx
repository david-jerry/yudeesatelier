import { SiteHeader } from "@/components/store/SiteHeader"
import { SiteFooter } from "@/components/store/SiteFooter"
import { BagSheet } from "@/components/store/BagSheet"
import { MusicControl } from "@/components/store/MusicControl"

export default function StoreLayout({ children }: Readonly<{ children: React.ReactNode }>) {
	return (
		<>
			<SiteHeader />
			<main id="main">{children}</main>
			<SiteFooter />
			<BagSheet />
			<MusicControl />
		</>
	)
}
