import type { Metadata } from "next"
import { CheckoutForm } from "./_components/CheckoutForm"

export const metadata: Metadata = { title: "Checkout · Yudee's Atelier", robots: { index: false } }

export default function CheckoutPage() {
	return (
		<div className="page-x pt-28 pb-24 lg:pt-36">
			<h1 className="display mb-12 border-b border-border pb-6 text-[clamp(56px,9vw,144px)]">Checkout</h1>
			<CheckoutForm />
		</div>
	)
}
