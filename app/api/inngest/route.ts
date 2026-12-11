import { serve } from "inngest/next"
import { inngest } from "@/inngest/client"
import {
    orderPaidEmails,
    orderStatusEmails,
    releaseExpiredOrdersCron,
    sendBulkEmailInngest,
    sendEmailInngest,
} from "@/inngest/functions"

export const { GET, POST, PUT } = serve({
    client: inngest,
    functions: [sendEmailInngest, sendBulkEmailInngest, orderPaidEmails, orderStatusEmails, releaseExpiredOrdersCron],
    streaming: true,
})
