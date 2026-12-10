import type { Metadata } from "next"
import { NewProduct } from "../_components/NewProduct"

export const metadata: Metadata = { title: "New product" }

export default function NewProductPage() {
	return <NewProduct />
}
