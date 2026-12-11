import { z } from "zod"

/** A browser crash report. Sizes are capped so a report can't be used to flood the alerts. */
export const clientErrorSchema = z.object({
	message: z.string().trim().min(1).max(500),
	stack: z.string().max(4000).optional(),
	digest: z.string().max(100).optional(),
	/** Page path only, never the query string (it can hold tokens). */
	path: z.string().max(300),
	boundary: z.enum(["page", "global"]),
})

export type ClientErrorReport = z.infer<typeof clientErrorSchema>
