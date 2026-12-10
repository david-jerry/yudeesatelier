import { buildLlmsFullTxt } from "@/lib/seo/llms"
import { catalogTextResponse } from "@/lib/seo/text-response"

export const dynamic = "force-dynamic"

export const GET = () => catalogTextResponse(buildLlmsFullTxt)
