import { config } from "@/config"
import { render } from "@react-email/components"
import { EmailLayout } from "./EmailLayout"

export interface BetterAuthResetPasswordEmailProps {
	username?: string
	token?: string
}

export const ResetPasswordEmail = ({ username, token }: BetterAuthResetPasswordEmailProps) => (
	<EmailLayout
		preview="Reset your password"
		heading={
			<>
				Reset your <strong>{config.TITLE}</strong> password
			</>
		}
		username={username}
		actionLabel="Reset Password"
		actionHref={`${config.BASE_URL}/auth/password-reset?token=${token}`}
		footnote="If you didn't request a password reset, please ignore this email or contact support if you have concerns."
	>
		We received a request to reset your password for your {config.TITLE} account. If you
		didn&apos;t make this request, you can safely ignore this email.
	</EmailLayout>
)

export const ResetPasswordEmailHTML = async ({ username, token }: BetterAuthResetPasswordEmailProps) =>
	render(<ResetPasswordEmail username={username} token={token} />)
