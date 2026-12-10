"use client"

import { useAuth } from "@/hooks/useAuth"
import { RestrictedAccess } from "@/components/dashboard/RestrictedAccess"
import { ProductEditor } from "./ProductEditor"

export function NewProduct() {
	const { isAdmin } = useAuth()
	if (!isAdmin) return <RestrictedAccess />
	return <ProductEditor />
}
