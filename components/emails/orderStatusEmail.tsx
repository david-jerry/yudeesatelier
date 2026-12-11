import { render } from "@react-email/components"
import { config } from "@/config"
import { EmailLayout } from "./EmailLayout"
import { OrderSummary, type OrderEmailData } from "./OrderSummary"

/** The fulfilment changes a customer is told about. */
export type CustomerOrderStatus = "shipped" | "delivered"

const COPY: Record<CustomerOrderStatus, { preview: string; heading: string; body: string }> = {
	shipped: {
		preview: "is on its way",
		heading: "Your order is on its way",
		body: "Your piece has left the studio. We will be in touch if the courier needs anything from you.",
	},
	delivered: {
		preview: "has been delivered",
		heading: "Your order has arrived",
		body: "Your order has been delivered. We hope it fits beautifully. If anything is not right, reply to this email and we will help.",
	},
}

type OrderStatusProps = { order: OrderEmailData; status: CustomerOrderStatus; orderHref: string; signedIn: boolean }

/** To the customer, when staff mark a paid order shipped or delivered. */
export const OrderStatusEmail = ({ order, status, orderHref, signedIn }: OrderStatusProps) => {
	const copy = COPY[status]
	return (
		<EmailLayout
			preview={`Order ${order.orderId} ${copy.preview}`}
			heading={copy.heading}
			username={order.customerName ?? undefined}
			actionLabel={signedIn ? "View your order" : "Back to the shop"}
			actionHref={orderHref}
			details={<OrderSummary order={order} />}
			footnote={`Questions? Reply to this email or write to ${config.SUPPORT_EMAIL}.`}
		>
			{copy.body}
		</EmailLayout>
	)
}

export const OrderStatusEmailHTML = (props: OrderStatusProps) => render(<OrderStatusEmail {...props} />)
