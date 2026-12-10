import { Suspense } from "react"
import VerifyEmailPage from "./VerifyEmail"

// VerifyEmailPage reads the token from the URL, so it renders on the client.
export default function VerifyEmail() {
	return (
		<Suspense>
			<VerifyEmailPage />
		</Suspense>
	)
}
