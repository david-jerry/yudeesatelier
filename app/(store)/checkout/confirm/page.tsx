import type { Metadata } from "next"
import { Suspense } from "react"
import { Confirm } from "./_components/Confirm"

export const metadata: Metadata = { title: "Order confirmation · Yudee's Atelier", robots: { index: false } }

export default function ConfirmPage() {
	return (
		<div className="page-x pt-28 pb-24 lg:pt-36">
			<Suspense>
				<Confirm />
			</Suspense>
		</div>
	)
}
