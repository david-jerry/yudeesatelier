"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"

import { config } from "@/config"
import { authClient } from "@/lib/authClient"
import { EmailFormData, emailSchema } from "../zodSchemas/auth"

import { AuthBackLink } from "@/components/auth/AuthBackLink"
import { AuthField } from "@/components/auth/AuthField"
import { AuthFormShell } from "@/components/auth/AuthFormShell"
import { AuthInput } from "@/components/auth/AuthInput"
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton"
import AuthFormFooter from "../_component/AuthFormFooter"

export function ForgotPasswordForm({ className }: { className?: string }) {
	const [isPending, startTransition] = React.useTransition()
	const [error, setError] = React.useState<string | null>(null)
	const router = useRouter()

	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm<EmailFormData>({
		resolver: zodResolver(emailSchema),
		defaultValues: { email: "" },
		mode: "onTouched",
	})

	const handleSubmitForm = React.useCallback(
		async (data: EmailFormData) => {
			setError(null)

			startTransition(async () => {
				try {
					await authClient.requestPasswordReset(
						{
							email: data.email,
							redirectTo: `${config.BASE_URL}/auth/reset-password`,
						},
						{
							async onSuccess() {
								toast.success("Reset Instructions Sent", {
									description: `We've sent a recovery link to ${data.email}.`,
								})
								router.push("/auth/login")
								reset()
							},
							onError(context) {
								const message =
									context.error.message ||
									"Failed to send reset token."
								toast.error("Reset Error", {
									description: message,
								})
								setError(message)
							},
						},
					)
				} catch (err) {
					setError("Reset failed. Please try again.")
					console.error("Reset error:", err)
				}
			})
		},
		[router, reset],
	)

	return (
		<AuthFormShell
			className={className}
			title="Recover Access"
			description="Enter your email and we'll send you a link to reset your password."
			onSubmit={handleSubmit(handleSubmitForm)}
			error={error}
			footer={<AuthFormFooter className="mt-4" />}
		>
			<AuthField
				id="email"
				label="Registered Email"
				error={errors.email?.message}
			>
				<AuthInput
					{...register("email")}
					id="email"
					type="email"
					placeholder="artisan@example.com"
					autoFocus
					disabled={isPending}
				/>
			</AuthField>

			<AuthSubmitButton isPending={isPending} className="mt-2">
				Send Recovery Link
			</AuthSubmitButton>

			<AuthBackLink>Back to Sign In</AuthBackLink>
		</AuthFormShell>
	)
}
