import { v2 as cloudinary } from "cloudinary"
import { z } from "zod"
import { config } from "@/config"
import { CLogger } from "@/lib/logger"

if (typeof window !== "undefined") throw new Error("lib/cloudinary.ts is server-only")

cloudinary.config({
	cloud_name: config.CLOUDINARY_NAME,
	api_key: config.CLOUDINARY_API,
	api_secret: config.CLOUDINARY_SECRET,
	secure: true,
})

/** Every product photo lives under this folder; the server refuses anything else. */
export const PRODUCT_IMAGE_FOLDER = "products"
const SIGNATURE_TTL_SECONDS = 15 * 60 // Cloudinary rejects signatures older than 1 hour anyway

export type UploadSignature = {
	cloudName: string
	apiKey: string
	timestamp: number
	signature: string
	folder: string
}

/** Short-lived signature that lets the browser upload one or more images straight to Cloudinary. */
export const signImageUpload = (): UploadSignature => {
	if (!config.CLOUDINARY_NAME || !config.CLOUDINARY_API || !config.CLOUDINARY_SECRET) {
		throw new Error("Cloudinary is not configured")
	}
	const timestamp = Math.floor(Date.now() / 1000)
	const signature = cloudinary.utils.api_sign_request(
		{ timestamp, folder: PRODUCT_IMAGE_FOLDER },
		config.CLOUDINARY_SECRET,
	)
	return { cloudName: config.CLOUDINARY_NAME, apiKey: config.CLOUDINARY_API, timestamp, signature, folder: PRODUCT_IMAGE_FOLDER }
}
export { SIGNATURE_TTL_SECONDS }

/**
 * An image the browser says it uploaded. Accepted only if it is on our Cloudinary
 * account, in the product folder, and the URL matches the public id.
 */
export const uploadedImageSchema = z
	.object({
		url: z.url().max(500),
		urlId: z.string().min(1).max(200),
	})
	.refine(
		({ url, urlId }) =>
			urlId.startsWith(`${PRODUCT_IMAGE_FOLDER}/`) &&
			url.startsWith(`https://res.cloudinary.com/${config.CLOUDINARY_NAME}/image/upload/`) &&
			url.includes(`/${urlId}.`),
		{ message: "Image is not from this store's media library" },
	)

export type { UploadedImage } from "@/lib/upload-image"

/** Best-effort delete; a failure is logged, never thrown, so it can't undo a committed write. */
export const destroyImages = async (publicIds: string[]) => {
	if (publicIds.length === 0) return
	try {
		const result = await cloudinary.api.delete_resources(publicIds)
		CLogger.info(`[cloudinary] deleted ${Object.keys(result.deleted ?? {}).length} image(s)`)
	} catch (error) {
		CLogger.error("[cloudinary] delete failed", { error, publicIds })
	}
}
