"use client"

import { useEffect } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Price } from "@/components/store/Price"
import { usePaymentConfirmation } from "@/hooks/useCheckout"
import { clearIdempotencyKeys } from "@/hooks/useIdempotencyKey"
import { useCartStore } from "@/hooks/useZustand"

const COPY = {
	paid: {
		title: "Thank you",
		body: "Your order is confirmed. We have emailed your receipt and will be in touch about delivery.",
	},
	pending: {
		title: "Almost there",
		body: "Paystack is still confirming your payment. This page updates on its own; you can also check your orders later.",
	},
	failed: {
		title: "Payment not completed",
		body: "No money was taken. Your bag is still here if you would like to try again.",
	},
} as const

/** Shows the server-verified payment result (README: "How payments stay correct", §4). */
export const Confirm = () => {
	const params = useSearchParams()
	const reference = params.get("reference") ?? params.get("trxref")
	const { data, isPending, isError, error, refetch } = usePaymentConfirmation(reference)
	const clearBag = useCartStore((s) => s.clear)

	useEffect(() => {
		if (data?.status === "paid") {
			clearBag()
			clearIdempotencyKeys()
		}
	}, [data?.status, clearBag])

	if (!reference) {
		return (
			<Result title="No payment to confirm" body="This link is missing its payment reference.">
				<Button asChild size="cta" variant="outline">
					<Link href="/shop">Back to the shop</Link>
				</Button>
			</Result>
		)
	}

	if (isPending) {
		return <Result title="Confirming" body="Checking your payment with Paystack. This takes a few seconds." live />
	}

	if (isError) {
		return (
			<Result title="We couldn't check your payment" body={`${error.message}. Your reference is ${reference}.`}>
				<Button size="cta" onClick={() => refetch()}>
					Try again
				</Button>
			</Result>
		)
	}

	const copy = COPY[data.status]
	return (
		<Result title={copy.title} body={copy.body} live={data.status === "pending"}>
			<dl className="grid w-full max-w-md grid-cols-2 gap-px border border-border bg-border text-left">
				<div className="bg-background p-4">
					<dt className="label">Order</dt>
					<dd className="mt-2 font-mono text-sm">{data.orderId}</dd>
				</div>
				<div className="bg-background p-4">
					<dt className="label">Total</dt>
					<dd className="mt-2">
						<Price amount={data.total} />
					</dd>
				</div>
			</dl>
			<div className="flex flex-wrap gap-3">
				{data.status === "failed" ? (
					<Button asChild size="cta">
						<Link href="/checkout">Try again</Link>
					</Button>
				) : (
					<Button asChild size="cta">
						<Link href="/dashboard/history">View your orders</Link>
					</Button>
				)}
				<Button asChild size="cta" variant="outline">
					<Link href="/shop">Keep shopping</Link>
				</Button>
			</div>
		</Result>
	)
}

const Result = ({
	title,
	body,
	live,
	children,
}: {
	title: string
	body: string
	live?: boolean
	children?: React.ReactNode
}) => (
	<div className="flex min-h-[60vh] flex-col items-start justify-center gap-8" aria-live={live ? "polite" : undefined}>
		<h1 className="display text-[clamp(64px,10vw,160px)]">{title}</h1>
		<p className="max-w-[52ch] text-[15px] leading-relaxed text-muted-foreground">{body}</p>
		{children}
	</div>
)
