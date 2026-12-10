import type { Metadata } from "next"
import { config } from "@/config"
import { LegalPage } from "@/components/store/LegalPage"
import { TERMS } from "@/content/policies"

export const metadata: Metadata = {
	title: "Terms and conditions · Yudee's Atelier",
	description: "Ordering, made-to-order pieces, sizing, payment, delivery, returns and refunds at Yudee's Atelier.",
	alternates: { canonical: "/terms" },
}

export default function TermsPage() {
	return (
		<LegalPage
			eyebrow="Terms and conditions"
			title="Terms"
			intro="The terms that apply when you shop with Yudee's Atelier. Because every piece is made for you, please read the sections on sizing and returns before you order."
			sections={TERMS}
			supportEmail={config.SUPPORT_EMAIL}
		/>
	)
}
