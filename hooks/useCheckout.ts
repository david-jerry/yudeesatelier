"use client"

import { useMutation, useQuery } from "@tanstack/react-query"
import { toast } from "sonner"
import { confirmPayment, createOrder } from "@/actions/checkout"
import { queryKeys } from "@/lib/query-keys"
import { unwrap } from "@/lib/unwrap"
import type { CreateOrderInput } from "@/lib/validation/checkout"

/**
 * Places the order. The idempotency key comes from the caller and is fixed for the
 * life of the checkout page, so double clicks and retries reuse the same order.
 */
export const useCreateOrder = () =>
	useMutation({
		mutationKey: ["checkout", "create-order"],
		mutationFn: async (input: CreateOrderInput) => unwrap(await createOrder(input)),
		retry: 2, // safe: the server deduplicates on idempotencyKey
		onError: (error) => toast.error(error.message),
	})

/** Server-verified payment result. Polls briefly while Paystack still reports pending. */
export const usePaymentConfirmation = (reference: string | null) =>
	useQuery({
		queryKey: queryKeys.checkout.confirm(reference ?? ""),
		enabled: Boolean(reference),
		queryFn: async () => unwrap(await confirmPayment({ reference: reference ?? "" })),
		refetchInterval: (query) =>
			query.state.data?.status === "pending" && query.state.dataUpdateCount < 10 ? 3000 : false,
		retry: 2,
		staleTime: Infinity,
	})
