"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useForm, SubmitHandler } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"

import { authClient } from "@/lib/authClient"
import { PasswordFormData, passwordSchema } from "../zodSchemas/auth"

import { AuthBackLink } from "@/components/auth/AuthBackLink"
import { AuthField } from "@/components/auth/AuthField"
import { AuthFormShell } from "@/components/auth/AuthFormShell"
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton"
import { PasswordInput } from "@/components/auth/PasswordInput"
import AuthFormFooter from "../_component/AuthFormFooter"

export function ResetPasswordForm({ className }: { className?: string }) {
	const [isPending, startTransition] = React.useTransition()
	const [error, setError] = React.useState<string | null>(null)
	const router = useRouter()

	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm<PasswordFormData>({
		resolver: zodResolver(passwordSchema),
		defaultValues: { password: "" },
		mode: "onTouched",
	})

	const handleSubmitForm: SubmitHandler<PasswordFormData> = React.useCallback(
		async (data) => {
			setError(null)

			startTransition(async () => {
				try {
					const token = new URLSearchParams(
						window.location.search,
					).get("token")

					if (!token) {
						setError(
							"Missing reset token. Please request a new link.",
						)
						return
					}

					await authClient.resetPassword(
						{
							newPassword: data.password,
							token,
						},
						{
							async onSuccess() {
								toast.success("Password Updated", {
									description:
										"Your security credentials have been successfully reset.",
								})
								router.push("/auth/login")
								reset()
							},
							onError(context) {
								const msg =
									context.error.message ||
									"Failed to reset your password."
								toast.error("Update Failed", {
									description: msg,
								})
								setError(msg)
							},
						},
					)
				} catch (err) {
					setError("An unexpected error occurred.")
					console.error("Reset error:", err)
				}
			})
		},
		[router, reset],
	)

	return (
		<AuthFormShell
			className={className}
			title="Secure Your Account"
			description="Choose a new password to get back into your account."
			onSubmit={handleSubmit(handleSubmitForm)}
			error={error}
			footer={<AuthFormFooter className="mt-4" />}
		>
			<AuthField
				id="password"
				label="New Password"
				error={errors.password?.message}
			>
				<PasswordInput
					{...register("password")}
					id="password"
					placeholder="••••••••"
					disabled={isPending}
				/>
			</AuthField>

			<AuthSubmitButton isPending={isPending} className="mt-2">
				Update Password
			</AuthSubmitButton>

			<AuthBackLink>Cancel and return</AuthBackLink>
		</AuthFormShell>
	)
}
