import { config } from "@/config"

/** The public origin, without a trailing slash (from DOMAIN in config.ts). */
export const SITE_URL = config.DOMAIN.replace(/\/+$/, "")

/** Absolute URL for a site path or an already-absolute URL. */
export const absoluteUrl = (pathOrUrl: string): string =>
	/^https?:\/\//.test(pathOrUrl) ? pathOrUrl : `${SITE_URL}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`

export const productUrl = (slug: string) => absoluteUrl(`/shop/${encodeURIComponent(slug)}`)
