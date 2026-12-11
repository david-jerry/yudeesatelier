import { NonRetriableError } from "inngest"
import { inngest } from "./client"
import { sendBulkEmail, sendMail, type Recipient } from "@/lib/mailer"
import { config } from "@/config"
import { releaseExpiredOrders } from "@/db/services/checkout"
import { loadOrderEmailContext } from "@/db/services/order-emails"
import { OrderConfirmationEmailHTML } from "@/components/emails/orderConfirmationEmail"
import { NewOrderAlertEmailHTML } from "@/components/emails/newOrderAlertEmail"
import { OrderStatusEmailHTML, type CustomerOrderStatus } from "@/components/emails/orderStatusEmail"

type EmailEventData = { to: string; subject: string; html: string }
type BulkEmailEventData = { subject: string; html: string; recipients: Recipient[] }

/**
 * One email (auth: verification, password reset). The Inngest event id is the
 * idempotency key, so a retried step never sends the same email twice.
 */
export const sendEmailInngest = inngest.createFunction(
    { id: "email", retries: 3, triggers: [{ event: "marketing/email" }] },
    async ({ event, step }) => {
        const { to, subject, html } = event.data as EmailEventData
        const id = await step.run("send-email", () =>
            sendMail({ to, subject, html, idempotencyKey: `email/${event.id ?? `${to}/${subject}`}` }),
        )
        return { id }
    },
)

/** The same email to many recipients, in batches of 100. */
export const sendBulkEmailInngest = inngest.createFunction(
    { id: "bulk-email", retries: 3, triggers: [{ event: "marketing/bulk-email" }] },
    async ({ event, step }) => {
        const { subject, html, recipients } = event.data as BulkEmailEventData
        const sent = await step.run("send-bulk", () =>
            sendBulkEmail({ subject, html, recipients, idempotencyKey: `bulk/${event.id ?? subject}` }),
        )
        return { sent }
    },
)

/**
 * A payment was verified with Paystack: receipt to the customer, alert to the studio.
 * Each email is its own step with its own idempotency key, so one failing never resends
 * the other.
 */
export const orderPaidEmails = inngest.createFunction(
    { id: "order-paid-emails", retries: 4, triggers: [{ event: "order/paid" }] },
    async ({ event, step }) => {
        const { orderId } = event.data as { orderId: string }
        const context = await step.run("load-order", () => loadOrderEmailContext(orderId))
        if (!context) throw new NonRetriableError(`Order ${orderId} not found`)

        if (context.email) {
            const email = context.email
            await step.run("email-customer", async () =>
                sendMail({
                    to: email,
                    subject: `Order ${orderId} confirmed · ${config.TITLE}`,
                    html: await OrderConfirmationEmailHTML({ order: context.data, orderHref: context.customerHref, signedIn: context.signedIn }),
                    idempotencyKey: `order-paid/${orderId}/customer`,
                }),
            )
        }
        await step.run("email-studio", async () =>
            sendMail({
                to: config.ADMIN_EMAIL,
                subject: `New order ${orderId} paid`,
                html: await NewOrderAlertEmailHTML({ order: context.data, customerEmail: context.email ?? "no email", dashboardHref: context.dashboardHref }),
                replyTo: context.email ?? undefined,
                idempotencyKey: `order-paid/${orderId}/studio`,
            }),
        )
        return { orderId }
    },
)

const CUSTOMER_STATUSES = new Set<CustomerOrderStatus>(["shipped", "delivered"])

/** Staff marked a paid order shipped or delivered: tell the customer once per change. */
export const orderStatusEmails = inngest.createFunction(
    { id: "order-status-emails", retries: 4, triggers: [{ event: "order/status-changed" }] },
    async ({ event, step }) => {
        const { orderId, status } = event.data as { orderId: string; status: string }
        if (!CUSTOMER_STATUSES.has(status as CustomerOrderStatus)) return { skipped: status }
        const customerStatus = status as CustomerOrderStatus

        const context = await step.run("load-order", () => loadOrderEmailContext(orderId))
        if (!context?.email) return { skipped: "no customer email" }
        const email = context.email

        await step.run("email-customer", async () =>
            sendMail({
                to: email,
                subject:
                    customerStatus === "shipped"
                        ? `Order ${orderId} is on its way · ${config.TITLE}`
                        : `Order ${orderId} has arrived · ${config.TITLE}`,
                html: await OrderStatusEmailHTML({ order: context.data, status: customerStatus, orderHref: context.customerHref, signedIn: context.signedIn }),
                idempotencyKey: `order-status/${orderId}/${customerStatus}`,
            }),
        )
        return { orderId, status }
    },
)

/**
 * Every 10 minutes: release stock held by unpaid orders older than 30 minutes. Each one is
 * re-checked with Paystack first, so a payment whose webhook went missing is still honoured.
 */
export const releaseExpiredOrdersCron = inngest.createFunction(
    { id: "release-expired-orders", retries: 1, concurrency: { limit: 1 }, triggers: [{ cron: "*/10 * * * *" }] },
    async ({ step }) => step.run("release", () => releaseExpiredOrders()),
)
