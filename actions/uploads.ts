"use server"

import { signImageUpload, type UploadSignature } from "@/lib/cloudinary"
import { requireStaff, toErrorResponse } from "@/lib/session"
import type { APIResponse } from "@/types/api"

/** Staff only: a signature for uploading product photos directly to Cloudinary. */
export async function getImageUploadSignature(): Promise<APIResponse<UploadSignature>> {
	try {
		await requireStaff()
		return { success: true, message: "Signed", data: signImageUpload(), timestamp: new Date() }
	} catch (error) {
		return toErrorResponse(error, { message: "Couldn't prepare the upload", code: "UPLOAD_SIGN_FAILED" })
	}
}
