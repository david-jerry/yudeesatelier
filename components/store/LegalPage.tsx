import { BRAND } from "@/content/brand"
import { LEGAL_UPDATED, type PolicySection } from "@/content/policies"

type LegalPageProps = {
	eyebrow: string
	title: string
	intro: string
	sections: PolicySection[]
	/** Public support address (config.SUPPORT_EMAIL); Instagram is always offered. */
	supportEmail?: string
}

/** Shared layout for the Terms and Privacy pages: heading, contents, sections, contact. */
export const LegalPage = ({ eyebrow, title, intro, sections, supportEmail }: LegalPageProps) => (
	<article className="page-x pt-32 pb-24 lg:pt-40 lg:pb-40">
		<header className="max-w-3xl">
			<p className="label">{eyebrow}</p>
			<h1 className="display mt-4 text-[clamp(56px,9vw,128px)]">{title}</h1>
			<p className="mt-6 max-w-[60ch] text-[15px] leading-relaxed text-muted-foreground">{intro}</p>
			<p className="label mt-6">Last updated {LEGAL_UPDATED}</p>
		</header>

		<div className="grid-12 mt-16 gap-y-12 border-t border-border pt-12">
			<nav aria-label="On this page" className="col-span-4 sm:col-span-8 lg:col-span-3">
				<ol className="space-y-2 lg:sticky lg:top-24">
					{sections.map((section, index) => (
						<li key={section.id}>
							<a href={`#${section.id}`} className="flex gap-3 text-sm text-muted-foreground hover:text-foreground">
								<span className="font-mono text-[11px] leading-5">{String(index + 1).padStart(2, "0")}</span>
								{section.title}
							</a>
						</li>
					))}
					<li>
						<a href="#contact" className="flex gap-3 text-sm text-muted-foreground hover:text-foreground">
							<span className="font-mono text-[11px] leading-5">{String(sections.length + 1).padStart(2, "0")}</span>
							Contact us
						</a>
					</li>
				</ol>
			</nav>

			<div className="col-span-4 space-y-14 sm:col-span-8 lg:col-span-7 lg:col-start-5">
				{sections.map((section, index) => (
					<section key={section.id} id={section.id} className="scroll-mt-24" aria-labelledby={`${section.id}-title`}>
						<p className="label">{String(index + 1).padStart(2, "0")}</p>
						<h2 id={`${section.id}-title`} className="font-heading mt-2 text-2xl font-semibold">
							{section.title}
						</h2>
						<div className="mt-4 space-y-4 text-[15px] leading-relaxed text-muted-foreground">
							{section.blocks.map((block, blockIndex) =>
								typeof block === "string" ? (
									<p key={blockIndex}>{block}</p>
								) : (
									<ul key={blockIndex} className="list-disc space-y-2 pl-5">
										{block.list.map((item) => (
											<li key={item}>{item}</li>
										))}
									</ul>
								),
							)}
						</div>
					</section>
				))}

				<section id="contact" className="scroll-mt-24 border-t border-border pt-10" aria-labelledby="contact-title">
					<h2 id="contact-title" className="font-heading text-2xl font-semibold">
						Contact us
					</h2>
					<p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
						For questions about an order, these terms or your information,{" "}
						{supportEmail ? (
							<>
								email{" "}
								<a href={`mailto:${supportEmail}`} className="text-foreground underline underline-offset-4">
									{supportEmail}
								</a>{" "}
								or{" "}
							</>
						) : null}
						send us a message on{" "}
						<a href={BRAND.social.instagram} target="_blank" rel="noreferrer" className="text-foreground underline underline-offset-4">
							Instagram
						</a>
						.
					</p>
				</section>
			</div>
		</div>
	</article>
)
