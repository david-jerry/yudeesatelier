import { render } from "@react-email/components"
import { config } from "@/config"
import { EmailLayout } from "./EmailLayout"
import { OrderSummary, type OrderEmailData } from "./OrderSummary"

type OrderConfirmationProps = { order: OrderEmailData; orderHref: string; signedIn: boolean }

/** To the customer, once Paystack has confirmed the payment on the server. */
export const OrderConfirmationEmail = ({ order, orderHref, signedIn }: OrderConfirmationProps) => (
	<EmailLayout
		preview={`Order ${order.orderId} is confirmed`}
		heading={
			<>
				Thank you, your order is <strong>confirmed</strong>
			</>
		}
		username={order.customerName ?? undefined}
		actionLabel={signedIn ? "View your order" : "Back to the shop"}
		actionHref={orderHref}
		details={<OrderSummary order={order} />}
		footnote={`Questions about your order? Reply to this email or write to ${config.SUPPORT_EMAIL}.`}
	>
		We have your payment and your piece is now in the studio queue. Every order is made by
		hand, so we will email you again when it is on its way.
	</EmailLayout>
)

export const OrderConfirmationEmailHTML = (props: OrderConfirmationProps) => render(<OrderConfirmationEmail {...props} />)
