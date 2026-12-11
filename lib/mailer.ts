/**
 * Transactional email through Resend. Server-only.
 *
 * Every send throws on failure so the Inngest step that called it is retried, and every
 * send can carry an idempotency key so a retried step never delivers the same email twice.
 */
import { Resend } from "resend"
import { config } from "@/config"
import { CLogger } from "./logger"

if (typeof window !== "undefined") throw new Error("lib/mailer.ts is server-only")

/** Resend accepts at most this many messages per batch call. */
const BATCH_LIMIT = 100

let client: Resend | null = null
const resend = () => {
    if (!config.RESEND_API_KEY) throw new Error("[mail] RESEND_API_KEY is not set")
    client ??= new Resend(config.RESEND_API_KEY)
    return client
}

export type SendMailProps = {
    to: string | string[]
    subject: string
    html: string
    from?: string
    /** Where customer replies go. Defaults to the support inbox. */
    replyTo?: string
    /** Same key = same email: Resend drops repeats for 24 hours. */
    idempotencyKey?: string
}

export type Recipient = { email: string; name: string }

export type SendBulkMailProps = {
    subject: string
    html: string
    from?: string
    recipients: Recipient[]
    /** Prefix for per-batch idempotency keys, so a retried bulk send resends nothing. */
    idempotencyKey?: string
}

/** Send one email. Throws when Resend refuses it. Returns Resend's message id. */
export const sendMail = async ({ to, subject, html, from, replyTo, idempotencyKey }: SendMailProps): Promise<string> => {
    const { data, error } = await resend().emails.send(
        {
            from: from ?? config.FROM_EMAIL,
            to,
            subject,
            html,
            replyTo: replyTo ?? config.SUPPORT_EMAIL,
        },
        idempotencyKey ? { idempotencyKey } : undefined,
    )
    if (error || !data) {
        throw new Error(`[mail] Resend refused "${subject}": ${error?.name ?? "unknown"}: ${error?.message ?? "no response"}`)
    }
    CLogger.info("[mail] sent", { id: data.id, subject })
    return data.id
}

/** Send the same email to many people, one message each, in batches of 100. */
export const sendBulkEmail = async ({ subject, html, from, recipients, idempotencyKey }: SendBulkMailProps): Promise<number> => {
    let sent = 0
    for (let start = 0; start < recipients.length; start += BATCH_LIMIT) {
        const batch = recipients.slice(start, start + BATCH_LIMIT).map((recipient) => ({
            from: from ?? config.FROM_EMAIL,
            to: `${recipient.name} <${recipient.email}>`,
            subject,
            html,
            replyTo: config.SUPPORT_EMAIL,
        }))
        const { data, error } = await resend().batch.send(
            batch,
            idempotencyKey ? { idempotencyKey: `${idempotencyKey}/${start}` } : undefined,
        )
        if (error || !data) throw new Error(`[mail] Resend refused a batch of "${subject}": ${error?.message ?? "no response"}`)
        sent += batch.length
    }
    CLogger.info("[mail] bulk sent", { subject, sent })
    return sent
}

export default sendMail
