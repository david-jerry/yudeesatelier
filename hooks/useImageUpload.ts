"use client"

import { useCallback, useState } from "react"
import { getImageUploadSignature } from "@/actions/uploads"
import { unwrap } from "@/lib/unwrap"
import { checkImageFile, uploadImage, type UploadedImage } from "@/lib/upload-image"

const PARALLEL_UPLOADS = 3

/**
 * Uploads files to Cloudinary, three at a time, with overall progress (0–1).
 * Throws on the first failure so the calling mutation can stop and report it.
 */
export const useImageUpload = () => {
	const [progress, setProgress] = useState<number | null>(null)

	const uploadAll = useCallback(async (files: File[]): Promise<UploadedImage[]> => {
		if (files.length === 0) return []
		const problem = files.map(checkImageFile).find(Boolean)
		if (problem) throw new Error(problem)

		const signature = unwrap(await getImageUploadSignature())
		const fractions = new Array<number>(files.length).fill(0)
		const report = () => setProgress(fractions.reduce((a, b) => a + b, 0) / files.length)
		const results = new Array<UploadedImage>(files.length)
		setProgress(0)

		try {
			let next = 0
			const worker = async () => {
				while (next < files.length) {
					const index = next++
					results[index] = await uploadImage(files[index], signature, (fraction) => {
						fractions[index] = fraction
						report()
					})
				}
			}
			await Promise.all(Array.from({ length: Math.min(PARALLEL_UPLOADS, files.length) }, worker))
			return results
		} finally {
			setProgress(null)
		}
	}, [])

	return { uploadAll, progress }
}
