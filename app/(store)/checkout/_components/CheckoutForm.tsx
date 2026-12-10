"use client"

import Image from "next/image"
import Link from "next/link"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PhoneInputField } from "@/components/common/inputs/PhoneNumberInput"
import { FormInput } from "@/components/store/FormInput"
import { Price } from "@/components/store/Price"
import { useAuth } from "@/hooks/useAuth"
import { useCreateOrder } from "@/hooks/useCheckout"
import { useHydrated } from "@/hooks/useHydrated"
import { useIdempotencyKey } from "@/hooks/useIdempotencyKey"
import { selectBagSubtotal, useCartStore } from "@/hooks/useZustand"
import { formatNaira } from "@/lib/money"
import { checkoutFormSchema, type CheckoutFormValues } from "@/lib/validation/checkout"

export const CheckoutForm = () => {
	const hydrated = useHydrated()
	const lines = useCartStore((s) => s.lines)
	const subtotal = useCartStore(selectBagSubtotal)
	const { user } = useAuth()
	const createOrder = useCreateOrder()
	const fingerprint = lines.map((l) => `${l.variantId}x${l.quantity}`).sort().join(",")
	const idempotencyKey = useIdempotencyKey(fingerprint)

	const form = useForm<CheckoutFormValues>({
		resolver: zodResolver(checkoutFormSchema),
		defaultValues: {
			email: user?.email ?? "",
			shipping: {
				fullName: user?.name ?? "",
				phone: "",
				address: "",
				city: "",
				state: "",
				postalCode: "",
				country: "Nigeria",
			},
		},
	})

	const onSubmit = form.handleSubmit((values) =>
		createOrder.mutate(
			{
				...values,
				idempotencyKey,
				items: lines.map((line) => ({ variantId: line.variantId, quantity: line.quantity })),
			},
			{ onSuccess: (result) => window.location.assign(result.authorizationUrl) },
		),
	)

	if (!hydrated) return <div className="min-h-[60vh]" />

	if (lines.length === 0) {
		return (
			<div className="flex min-h-[50vh] flex-col items-start justify-center gap-6">
				<p className="display text-7xl">Your bag is empty</p>
				<Button asChild size="cta" variant="outline">
					<Link href="/shop">Browse the collection</Link>
				</Button>
			</div>
		)
	}

	const busy = createOrder.isPending || createOrder.isSuccess

	return (
		<form onSubmit={onSubmit} noValidate className="grid-12 gap-y-14">
			<div className="col-span-4 space-y-14 sm:col-span-8 lg:col-span-7">
				<fieldset className="space-y-6" disabled={busy}>
					<legend className="label mb-6 text-foreground">01 · Contact</legend>
					<FormInput control={form.control} name="email" label="Email" type="email" autoComplete="email" />
					<Controller
						control={form.control}
						name="shipping.phone"
						render={({ field, fieldState }) => (
							<PhoneInputField label="Phone" defaultCountry="NG" field={field} fieldState={fieldState} />
						)}
					/>
				</fieldset>

				<fieldset className="space-y-6" disabled={busy}>
					<legend className="label mb-6 text-foreground">02 · Delivery address</legend>
					<FormInput control={form.control} name="shipping.fullName" label="Full name" autoComplete="name" />
					<FormInput control={form.control} name="shipping.address" label="Street address" autoComplete="street-address" />
					<div className="grid gap-6 sm:grid-cols-2">
						<FormInput control={form.control} name="shipping.city" label="City" autoComplete="address-level2" />
						<FormInput control={form.control} name="shipping.state" label="State" autoComplete="address-level1" />
					</div>
					<div className="grid gap-6 sm:grid-cols-2">
						<FormInput control={form.control} name="shipping.postalCode" label="Postal code (optional)" autoComplete="postal-code" />
						<FormInput control={form.control} name="shipping.country" label="Country" autoComplete="country-name" />
					</div>
				</fieldset>
			</div>

			<aside className="col-span-4 sm:col-span-8 lg:col-span-4 lg:col-start-9">
				<div className="border border-border p-6 lg:sticky lg:top-24">
					<p className="label text-foreground">Summary</p>
					<ul className="mt-6 divide-y divide-border">
						{lines.map((line) => (
							<li key={line.variantId} className="flex gap-4 py-4">
								<div className="relative aspect-[4/5] w-16 shrink-0 bg-bone">
									{line.image ? <Image src={line.image} alt="" fill sizes="64px" className="object-cover" /> : null}
								</div>
								<div className="flex flex-1 justify-between gap-3">
									<div>
										<p className="text-sm font-medium">{line.name}</p>
										<p className="label mt-1">
											{line.size} · Qty {line.quantity}
										</p>
									</div>
									<Price amount={line.unitPrice * line.quantity} />
								</div>
							</li>
						))}
					</ul>
					<dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
						<div className="flex justify-between">
							<dt className="text-muted-foreground">Subtotal</dt>
							<dd>
								<Price amount={subtotal} />
							</dd>
						</div>
						<div className="flex justify-between">
							<dt className="text-muted-foreground">Delivery</dt>
							<dd className="font-mono text-[12px]">Confirmed by email</dd>
						</div>
					</dl>
					<Button type="submit" size="cta" className="mt-6 w-full" disabled={busy}>
						<Lock className="size-3.5" />
						{busy ? "Taking you to payment" : `Pay ${formatNaira(subtotal)}`}
					</Button>
					<p className="mt-3 text-center text-xs text-muted-foreground">
						Prices are confirmed on our server before you pay. Payment is handled securely by Paystack.
					</p>
				</div>
			</aside>
		</form>
	)
}
