"use client"

import React, { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { queryKeys } from "@/lib/query-keys"
import { useAuth } from "@/hooks/useAuth"
import { authClient } from "@/lib/authClient"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Laptop, Smartphone, LogOut, Loader2 } from "lucide-react"
import { ListHeader } from "@/components/dashboard/ListHeader"
import { ListSkeleton } from "@/components/dashboard/ListSkeleton"
import { SectionHeading } from "@/components/dashboard/SectionHeading"
import { StatusBadge } from "@/components/dashboard/StatusBadge"
import { toast } from "sonner"

export default function ProfilePageComponent() {
	const { user, updateProfile, revokeSession, isAdmin, isStaff } = useAuth()
	const { data: sessionData } = authClient.useSession()

	const queryClient = useQueryClient()
	const [name, setName] = useState(user?.name || "")

	// Signed-in devices and linked sign-in methods, read together.
	const { data: security, isPending: isLoadingData } = useQuery({
		queryKey: queryKeys.account.security,
		queryFn: async () => {
			const [sRes, aRes] = await Promise.all([authClient.listSessions(), authClient.listAccounts()])
			if (sRes.error || aRes.error) throw new Error("Couldn't load your devices")
			return { sessions: sRes.data ?? [], accounts: aRes.data ?? [] }
		},
	})
	const sessions = security?.sessions ?? []
	const accounts = security?.accounts ?? []

	const { mutate: saveName, isPending } = useMutation({
		mutationFn: (next: string) => updateProfile({ name: next }),
		onSuccess: () => toast.success("Profile saved"),
		onError: () => toast.error("Couldn't save your profile"),
	})

	const { mutate: handleRevoke } = useMutation({
		mutationFn: (token: string) => revokeSession(token),
		onError: () => toast.error("Couldn't sign that device out"),
		onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.account.security }),
	})

	const handleUpdate = (e: React.FormEvent) => {
		e.preventDefault()
		if (name.trim()) saveName(name.trim())
	}

	const role = isAdmin ? "Administrator" : isStaff ? "Staff" : "Customer"

	return (
		<div className="space-y-12">
			<ListHeader eyebrow="Your account" title="Profile" />

			<div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
				{/* Details */}
				<section className="space-y-6 lg:col-span-5">
					<SectionHeading
						title="Details"
						action={
							<StatusBadge
								status={user?.emailVerified ? "approved" : "pending"}
								label={user?.emailVerified ? "Verified" : "Not verified"}
							/>
						}
					/>
					<form onSubmit={handleUpdate} className="space-y-6">
						<div className="space-y-2">
							<Label htmlFor="name" className={LABEL}>
								Full name
							</Label>
							<Input
								id="name"
								value={name}
								onChange={(e) => setName(e.target.value)}
								autoComplete="name"
								className="h-11 rounded-none border-input bg-transparent shadow-none focus-visible:border-primary focus-visible:ring-0 dark:bg-transparent"
								placeholder="Your name"
							/>
						</div>

						<div className="space-y-2">
							<p className={LABEL}>Email</p>
							<p className="flex h-11 items-center truncate border border-border bg-muted/50 px-3 font-mono text-[13px] text-muted-foreground">
								{user?.email}
							</p>
						</div>

						<div className="space-y-2">
							<p className={LABEL}>Account type</p>
							<p className="flex h-11 items-center gap-3 border border-border px-3 text-[14px]">
								<StatusBadge status={isAdmin || isStaff ? "staff" : "customer"} label={role} />
							</p>
						</div>

						<Button
							type="submit"
							disabled={isPending || name === user?.name}
							className="h-13 w-full rounded-none font-mono text-[12px] uppercase tracking-[0.12em]"
						>
							{isPending ? <Loader2 className="size-4 animate-spin" aria-label="Saving" /> : "Save changes"}
						</Button>
					</form>
				</section>

				<div className="space-y-12 lg:col-span-7">
					{/* Linked Accounts */}
					<section className="space-y-4">
						<SectionHeading title="Sign-in methods" />
						{isLoadingData ? (
							<ListSkeleton rows={1} />
						) : accounts.length === 0 ? (
							<p className="text-sm text-muted-foreground">No sign-in methods found.</p>
						) : (
							<ul>
								{accounts.map((acc) => (
									<li key={acc.id} className="flex items-center justify-between gap-4 border-b border-border py-4">
										<div className="flex items-center gap-4">
											<span className="grid size-10 place-items-center border border-border font-mono text-[11px] uppercase">
												{acc.providerId.substring(0, 2)}
											</span>
											<div className="space-y-1.5">
												<p className="font-heading text-[15px] font-medium capitalize">
													{acc.providerId === "credential" ? "Email and password" : acc.providerId}
												</p>
												<p className="label">Added {new Date(acc.createdAt).toLocaleDateString()}</p>
											</div>
										</div>
										<StatusBadge status="approved" label="Active" />
									</li>
								))}
							</ul>
						)}
					</section>

					{/* Active Sessions */}
					<section className="space-y-4">
						<SectionHeading title="Signed-in devices" />
						{isLoadingData ? (
							<ListSkeleton rows={2} />
						) : (
							<ul>
								{sessions.map((sess) => {
									const isCurrent = sess.id === sessionData?.session.id
									const isMobileDevice = sess.userAgent?.toLowerCase().includes("mobile")
									return (
										<li key={sess.id} className="flex items-center justify-between gap-4 border-b border-border py-4">
											<div className="flex min-w-0 items-center gap-4">
												<span className="grid size-10 shrink-0 place-items-center border border-border">
													{isMobileDevice ? (
														<Smartphone aria-hidden className="size-4" strokeWidth={1.5} />
													) : (
														<Laptop aria-hidden className="size-4" strokeWidth={1.5} />
													)}
												</span>
												<div className="min-w-0 space-y-1.5">
													<div className="flex items-center gap-2">
														<p className="font-mono text-[13px]">{sess.ipAddress || "Unknown IP"}</p>
														{isCurrent && <StatusBadge status="approved" label="This device" className="h-5" />}
													</div>
													<p className="max-w-md truncate text-[12px] text-muted-foreground">
														{sess.userAgent || "Unknown browser"}
													</p>
												</div>
											</div>
											{!isCurrent && (
												<Button
													variant="ghost"
													size="sm"
													onClick={() => handleRevoke(sess.token)}
													className="h-9 shrink-0 rounded-none font-mono text-[10px] uppercase tracking-[0.08em] text-destructive hover:bg-destructive/10 hover:text-destructive"
												>
													<LogOut className="size-3.5" strokeWidth={1.5} />
													Sign out
												</Button>
											)}
										</li>
									)
								})}
							</ul>
						)}
					</section>
				</div>
			</div>
		</div>
	)
}

const LABEL = "font-mono text-[11px] font-normal uppercase tracking-[0.08em] text-muted-foreground"
