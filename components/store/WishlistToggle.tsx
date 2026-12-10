"use client"

import { Heart } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { useAuth } from "@/hooks/useAuth"
import { useToggleWishlist, useWishlist } from "@/hooks/useWishlist"
import { cn } from "@/lib/utils"

type WishlistToggleProps = { productId: string; productName: string; className?: string }

export const WishlistToggle = ({ productId, productName, className }: WishlistToggleProps) => {
	const { isAuthenticated } = useAuth()
	const router = useRouter()
	const { isInWishlist } = useWishlist()
	const toggle = useToggleWishlist()
	const saved = isInWishlist(productId)

	const onClick = (event: React.MouseEvent) => {
		event.preventDefault()
		event.stopPropagation()
		if (!isAuthenticated) {
			toast("Sign in to save pieces")
			router.push(`/auth/login?redirect=${encodeURIComponent(window.location.pathname)}`)
			return
		}
		toggle.mutate({ productId, saved })
	}

	return (
		<button
			type="button"
			onClick={onClick}
			aria-pressed={saved}
			aria-label={saved ? `Remove ${productName} from saved` : `Save ${productName}`}
			className={cn("grid size-9 place-items-center transition-opacity hover:opacity-70", className)}
		>
			<Heart className={cn("size-4", saved && "fill-current")} strokeWidth={1.5} />
		</button>
	)
}
