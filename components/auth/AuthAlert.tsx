/** Form-level error shown above the fields. Renders nothing when there is no message. */
export const AuthAlert = ({ message }: { message: string | null }) => {
	if (!message) return null
	return (
		<div role="alert" className="border border-destructive/20 bg-destructive/10 px-3 py-2">
			<p className="label text-center text-destructive">{message}</p>
		</div>
	)
}
