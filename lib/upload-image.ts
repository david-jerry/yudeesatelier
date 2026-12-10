import type { UploadSignature } from "@/lib/cloudinary"

export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024 // Cloudinary free plan limit for images

export type UploadedImage = { url: string; urlId: string }

/** Returns a shopper-readable problem with the file, or null if it can be uploaded. */
export const checkImageFile = (file: File): string | null => {
	if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
		return `${file.name}: use a JPEG, PNG, WebP or AVIF image`
	}
	if (file.size > MAX_IMAGE_BYTES) {
		return `${file.name}: images must be 10 MB or smaller (this one is ${(file.size / 1024 / 1024).toFixed(1)} MB)`
	}
	return null
}

/** Uploads one image straight to Cloudinary with a server-issued signature. */
export const uploadImage = (
	file: File,
	signature: UploadSignature,
	onProgress?: (fraction: number) => void,
): Promise<UploadedImage> =>
	new Promise((resolve, reject) => {
		const body = new FormData()
		body.append("file", file)
		body.append("api_key", signature.apiKey)
		body.append("timestamp", String(signature.timestamp))
		body.append("signature", signature.signature)
		body.append("folder", signature.folder)

		const xhr = new XMLHttpRequest()
		xhr.open("POST", `https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`)
		xhr.upload.onprogress = (event) => {
			if (event.lengthComputable) onProgress?.(event.loaded / event.total)
		}
		xhr.onload = () => {
			const response = JSON.parse(xhr.responseText || "{}") as {
				secure_url?: string
				public_id?: string
				error?: { message?: string }
			}
			if (xhr.status >= 200 && xhr.status < 300 && response.secure_url && response.public_id) {
				resolve({ url: response.secure_url, urlId: response.public_id })
			} else {
				reject(new Error(`${file.name}: ${response.error?.message ?? `upload failed (${xhr.status})`}`))
			}
		}
		xhr.onerror = () => reject(new Error(`${file.name}: network error while uploading`))
		xhr.send(body)
	})
