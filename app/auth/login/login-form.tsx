"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import {
	IconFingerprint,
	IconBrandLinkedinFilled,
	IconBrandGoogleFilled,
} from "@tabler/icons-react"

import { cn } from "@/lib/utils"
import { config } from "@/config"
import { authClient } from "@/lib/authClient"
import { checkEmailExists } from "@/actions/auth"
import { LoginFormData, loginSchema } from "../zodSchemas/auth"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { AuthField } from "@/components/auth/AuthField"
import { AuthHeading } from "@/components/auth/AuthHeading"
import { AuthInput } from "@/components/auth/AuthInput"
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton"
import { PasswordInput } from "@/components/auth/PasswordInput"
import AuthFormFooter from "../_component/AuthFormFooter"

export function LoginForm({
	className,
	...props
}: React.ComponentProps<"div">) {
	const { refetch } = authClient.useSession()
	const [isPending, startTransition] = React.useTransition()
	const [showPassword, setShowPassword] = React.useState(false)
	const router = useRouter()

	const {
		control,
		handleSubmit,
		setValue,
		setFocus,
		trigger,
		getValues,
		formState: { errors, isSubmitting },
	} = useForm<LoginFormData>({
		resolver: zodResolver(loginSchema),
		defaultValues: { email: "", password: "" },
		mode: "onTouched",
	})

	const isLoading = isPending || isSubmitting

	const onEmailStep = async () => {
		const emailValid = await trigger("email")
		if (!emailValid) return

		const { email } = getValues()
		startTransition(async () => {
			try {
				const res = await checkEmailExists({ email })
				if (res.success && !res.data) {
					toast.info("Account Not Found", {
						description: "Join the atelier to start benefiting.",
					})
					router.push("/auth/signup")
				} else {
					setShowPassword(true)
					setTimeout(() => setFocus("password"), 100)
				}
			} catch (err) {
				toast.error("Login email check failed", { description: err instanceof Error ? err.message : "An unknown error occurred" })
			}
		})
	}

	const handleLogin = async (data: LoginFormData) => {
		await authClient.signIn.email(
			{
				email: data.email,
				password: data.password,
				callbackURL: `${config.BASE_URL}/dashboard`,
			},
			{
				onSuccess: () => {
					refetch()
					toast.success("Welcome back to the Atelier")
					router.push("/dashboard")
				},
				onError: (ctx) => {
					toast.error(ctx.error.message || "Authentication failed")
				},
			},
		)
	}

	const handleSocialAuth = (provider: "google" | "linkedin") => {
		authClient.signIn.social({
			provider,
			callbackURL: `${config.BASE_URL}/dashboard`,
		})
	}

	return (
		<div
			className={cn("grid gap-8 w-full max-w-100 mx-auto", className)}
			{...props}
		>
			<AuthHeading
				title="Sign In"
				description="Access your curated workspace."
			/>

			<form
				onSubmit={
					showPassword
						? handleSubmit(handleLogin)
						: (e) => e.preventDefault()
				}
				className="grid gap-6"
			>
				<AuthField id="email" label="Email Address">
					<Controller
						control={control}
						name="email"
						render={({ field }) => (
							<AuthInput
								{...field}
								id="email"
								type="email"
								placeholder="artisan@yudees.com"
								readOnly={showPassword}
								disabled={isLoading}
							/>
						)}
					/>
				</AuthField>

				<AnimatePresence>
					{showPassword && (
						<motion.div
							initial={{ opacity: 0, height: 0 }}
							animate={{ opacity: 1, height: "auto" }}
							exit={{ opacity: 0, height: 0 }}
							className="space-y-4 overflow-hidden"
						>
							<AuthField
								id="password"
								label="Password"
								action={
									<Link
										href="/auth/forgot-password"
										className="label transition-colors hover:text-foreground"
									>
										Forgot?
									</Link>
								}
							>
								<Controller
									control={control}
									name="password"
									render={({ field }) => (
										<PasswordInput
											{...field}
											id="password"
											disabled={isLoading}
										/>
									)}
								/>
							</AuthField>
						</motion.div>
					)}
				</AnimatePresence>

				<AuthSubmitButton
					type={showPassword ? "submit" : "button"}
					onClick={
						showPassword ? handleSubmit(handleLogin) : onEmailStep
					}
					isPending={isLoading}
				>
					{showPassword ? "Sign In" : "Continue"}
				</AuthSubmitButton>

				<div className="relative py-2">
					<div className="absolute inset-0 flex items-center">
						<Separator />
					</div>
					<div className="relative flex justify-center text-[10px] uppercase tracking-widest bg-background px-2 text-muted-foreground">
						Or Social Access
					</div>
				</div>

				<div className="grid grid-cols-2 gap-3">
					<Button
						variant="outline"
						className="rounded-none border-muted h-11 text-[10px] uppercase tracking-wider py-2"
						onClick={() => handleSocialAuth("linkedin")}
					>
						<IconBrandLinkedinFilled
							size={18}
							className="text-[#0077B5]"
						/>{" "}
						LinkedIn
					</Button>
					<Button
						variant="outline"
						className="rounded-none border-muted h-11 text-[10px] uppercase tracking-wider py-2"
						onClick={() => handleSocialAuth("google")}
					>
						<IconBrandGoogleFilled
							size={18}
							className="text-[#DB4437]"
						/>{" "}
						Google
					</Button>
				</div>

				<Button
					variant="ghost"
					className="rounded-none text-[10px] uppercase tracking-widest font-light"
					onClick={() => authClient.signIn.passkey()}
				>
					<IconFingerprint
						size={18}
						className="mr-2 stroke-[1.2]"
					/>{" "}
					Biometric Sign In
				</Button>
			</form>

			<div className="space-y-4">
				<AuthFormFooter />
				<p className="text-center text-[10px] text-muted-foreground uppercase tracking-widest">
					New to the Atelier?{" "}
					<Link
						href="/auth/signup"
						className="text-primary hover:underline"
					>
						Create Account
					</Link>
				</p>
			</div>
		</div>
	)
}
