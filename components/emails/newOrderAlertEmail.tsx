import { render } from "@react-email/components"
import { EmailLayout } from "./EmailLayout"
import { OrderSummary, type OrderEmailData } from "./OrderSummary"

type NewOrderAlertProps = { order: OrderEmailData; customerEmail: string; dashboardHref: string }

/** To the studio inbox, for every paid order. */
export const NewOrderAlertEmail = ({ order, customerEmail, dashboardHref }: NewOrderAlertProps) => (
	<EmailLayout
		preview={`New paid order ${order.orderId}`}
		heading={
			<>
				New <strong>paid</strong> order
			</>
		}
		username="Studio"
		actionLabel="Open in the dashboard"
		actionHref={dashboardHref}
		details={<OrderSummary order={order} />}
		footnote="Payment was verified with Paystack on the server before this email was sent."
	>
		{order.customerName ?? "A customer"} ({customerEmail}) has paid for order {order.orderId}.
		Mark it processing in the dashboard when work starts.
	</EmailLayout>
)

export const NewOrderAlertEmailHTML = (props: NewOrderAlertProps) => render(<NewOrderAlertEmail {...props} />)
