import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const initials = (name: string) =>
	name
		.split(" ")
		.map((n) => n[0])
		.join("")
		.toUpperCase()
		.substring(0, 2)

/** Square avatar with an initials fallback. */
export function UserAvatar({ name, image }: { name: string | null; image: string | null | undefined }) {
	const label = name || "User"
	return (
		<Avatar className="size-10 shrink-0 rounded-none border border-border">
			<AvatarImage
				src={image || `https://ui-avatars.com/api/?name=${encodeURIComponent(label)}&background=random&size=128`}
				alt=""
				className="rounded-none object-cover"
			/>
			<AvatarFallback className="rounded-none bg-muted font-mono text-[11px]">{initials(label)}</AvatarFallback>
		</Avatar>
	)
}
