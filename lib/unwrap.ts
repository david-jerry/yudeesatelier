import type { APIResponse } from "@/types/api"

export class ActionError extends Error {
	constructor(
		message: string,
		readonly code?: string,
	) {
		super(message)
		this.name = "ActionError"
	}
}

/** Turn an APIResponse into data or a thrown ActionError, so TanStack Query sees failures. */
export const unwrap = <T>(response: APIResponse<T>): T => {
	if (!response.success || response.data === undefined) {
		throw new ActionError(response.message || "Something went wrong", response.error_code)
	}
	return response.data
}
