import { SiteHeader } from "@/components/store/SiteHeader"
import { SiteFooter } from "@/components/store/SiteFooter"
import { BagSheet } from "@/components/store/BagSheet"
import { MusicControl } from "@/components/store/MusicControl"
import { JsonLd } from "@/components/seo/JsonLd"
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo/json-ld"

export default function StoreLayout({ children }: Readonly<{ children: React.ReactNode }>) {
	return (
		<>
			<JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
			<SiteHeader />
			<main id="main">{children}</main>
			<SiteFooter />
			<BagSheet />
			<MusicControl />
		</>
	)
}
