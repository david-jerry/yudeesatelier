import type { ReactNode } from "react"
import {
	Body,
	Button,
	Container,
	Head,
	Heading,
	Hr,
	Html,
	Link,
	Preview,
	Section,
	Tailwind,
	Text,
} from "@react-email/components"

type EmailLayoutProps = {
	preview: string
	heading: ReactNode
	username?: string
	/** Main message, shown under the greeting. */
	children: ReactNode
	actionLabel: string
	actionHref: string
	/** Small print under the rule. */
	footnote: ReactNode
	/** Block content (an order summary, an address) between the message and the action. */
	details?: ReactNode
}

/** Shared monochrome shell for transactional emails: greeting, one action, fallback link, small print. */
export const EmailLayout = ({
	preview,
	heading,
	username,
	children,
	actionLabel,
	actionHref,
	footnote,
	details,
}: EmailLayoutProps) => (
	<Html>
		<Head />
		<Preview>{preview}</Preview>
		<Tailwind>
			<Body className="bg-[#F5F3EF] my-auto mx-auto font-sans px-2">
				<Container className="border border-solid border-[#0B0B0B1F] bg-[#F5F3EF] my-10 mx-auto p-5 max-w-116.25">
					<Heading className="text-[#0B0B0B] text-[24px] font-normal text-center p-0 my-7.5 mx-0">
						{heading}
					</Heading>
					<Text className="text-[#0B0B0B] text-[14px] leading-6">
						Hello{username ? ` ${username}` : ""},
					</Text>
					<Text className="text-[#0B0B0B] text-[14px] leading-6">{children}</Text>
					{details}
					<Section className="text-center mt-8 mb-8">
						<Button
							className="bg-[#0B0B0B] text-[#F5F3EF] text-[12px] font-semibold uppercase tracking-[0.08em] no-underline text-center px-5 py-3"
							href={actionHref}
						>
							{actionLabel}
						</Button>
					</Section>
					<Text className="text-[#0B0B0B] text-[14px] leading-6">
						Or copy and paste this URL into your browser:{" "}
						<Link href={actionHref} className="text-[#0B0B0B] underline">
							{actionHref}
						</Link>
					</Text>
					<Hr className="border border-solid border-[#0B0B0B1F] my-6.5 mx-0 w-full" />
					<Text className="text-[#6E6A64] text-[12px] leading-6">{footnote}</Text>
				</Container>
			</Body>
		</Tailwind>
	</Html>
)
