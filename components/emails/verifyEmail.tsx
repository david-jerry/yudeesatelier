import { config } from "@/config"
import { render } from "@react-email/components"
import { EmailLayout } from "./EmailLayout"

interface BetterAuthVerifyEmailProps {
	username: string
	verifyLink: string
}

export const VerifyEmail = ({ username, verifyLink }: BetterAuthVerifyEmailProps) => (
	<EmailLayout
		preview="Verify your email address"
		heading={
			<>
				Verify your <strong>Email</strong> account
			</>
		}
		username={username}
		actionLabel="Verify Email"
		actionHref={verifyLink}
		footnote="If you didn't create this account, please ignore this email or contact support if you have concerns."
	>
		Welcome to {config.TITLE}! Please verify your email address to activate your account. If
		you didn&lsquo;t create this account, you can safely ignore this email.
	</EmailLayout>
)

export const VerifyEmailHTML = async ({ username, verifyLink }: BetterAuthVerifyEmailProps) =>
	render(<VerifyEmail username={username} verifyLink={verifyLink} />)
