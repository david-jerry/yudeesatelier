import type { Metadata } from "next"
import { config } from "@/config"
import { LegalPage } from "@/components/store/LegalPage"
import { PRIVACY } from "@/content/policies"

export const metadata: Metadata = {
	title: "Privacy notice · Yudee's Atelier",
	description: "What personal information Yudee's Atelier collects, why, who it is shared with, and your rights.",
	alternates: { canonical: "/privacy" },
}

export default function PrivacyPage() {
	return (
		<LegalPage
			eyebrow="Privacy notice"
			title="Privacy"
			intro="How Yudee's Atelier handles your personal information when you browse, create an account or place an order."
			sections={PRIVACY}
			supportEmail={config.SUPPORT_EMAIL}
		/>
	)
}
