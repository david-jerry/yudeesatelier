import type { Metadata } from "next"
import { OrderDetailPage } from "../OrderDetail"

export const metadata: Metadata = { title: "Order" }

export default async function OrderPage({ params }: { params: Promise<{ orderId: string }> }) {
	const { orderId } = await params
	return <OrderDetailPage orderId={orderId} />
}
