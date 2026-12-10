/**
 * Customer-facing policies: the single source for the Terms page, the Privacy page and
 * the FAQ on the About page. Plain language, and only what the site actually does.
 * Have a Nigerian lawyer review before relying on them; update LEGAL_UPDATED on change.
 */

export const LEGAL_UPDATED = "10 December 2026"

/** A paragraph, or a bulleted list. */
export type PolicyBlock = string | { list: string[] }
export type PolicySection = { id: string; title: string; blocks: PolicyBlock[] }

export const TERMS: PolicySection[] = [
	{
		id: "about",
		title: "About these terms",
		blocks: [
			"These terms cover every order placed on this website with Yudee's Atelier (\"we\", \"us\"). By placing an order or creating an account, you agree to them. Please read them, especially the sections on made-to-order pieces and returns.",
		],
	},
	{
		id: "orders",
		title: "Placing an order",
		blocks: [
			"Prices are shown in Nigerian naira (NGN) and include the size you choose. The total you pay is the total shown at checkout.",
			"Your order is confirmed only once your payment is confirmed. We then email you a confirmation.",
			"Pieces in your bag are held for you for 30 minutes while you pay. If payment is not completed in that time, the order lapses and the pieces become available to others.",
			"If we cannot fulfil an order, for example because of an error in a price or a piece that turns out to be unavailable, we will tell you and refund you in full.",
		],
	},
	{
		id: "made-to-order",
		title: "Made-to-order pieces",
		blocks: [
			"Every piece is cut and finished by hand. Small variations in texture, grain, shade and finish are part of handmade clothing and are not defects.",
			"Making times are estimates. They depend on the piece and how many orders we are making, and we will keep you updated if yours will take longer.",
		],
	},
	{
		id: "sizing",
		title: "Sizes and measurements",
		blocks: [
			"Each size on a product page lists its measurements. Please check them against your own before you order.",
			"You are responsible for choosing the right size and for any measurements you give us. Once a piece has been cut, it cannot be changed to a different size.",
		],
	},
	{
		id: "payment",
		title: "Payment",
		blocks: [
			"Payments are processed by Paystack. Your card details go directly to Paystack: we never see or store your full card number or security code.",
		],
	},
	{
		id: "delivery",
		title: "Delivery",
		blocks: [
			"We deliver to the address you give at checkout, so please make sure it is complete and correct. We are not responsible for delays or losses caused by an incorrect address.",
			"If a delivery fee applies to your order, it is not refundable.",
		],
	},
	{
		id: "returns",
		title: "Returns, remakes and refunds",
		blocks: [
			"Because each piece is made for you, it cannot be restocked or resold. We therefore do not accept returns or give refunds for a change of mind, or for a size or measurements you chose.",
			"If your piece arrives with a fault in how it was made, for example a seam that has come apart before it was worn, or the wrong fabric, contact us as soon as possible with your order number and photos. We will remake the piece or give you store credit.",
			"This does not affect any rights you have under Nigerian consumer protection law.",
		],
	},
	{
		id: "accounts",
		title: "Your account",
		blocks: [
			"Keep your password private; you are responsible for activity on your account. We may suspend or close an account that is used for fraud or abuse, including fraudulent orders.",
			"Reviews you post must be honest and respectful. We may remove reviews that are abusive, misleading or unrelated to the piece.",
		],
	},
	{
		id: "content",
		title: "Our designs and content",
		blocks: [
			"Our designs, photographs, logo and text belong to Yudee's Atelier. Please do not copy or reuse them without our permission.",
		],
	},
	{
		id: "liability",
		title: "Our responsibility to you",
		blocks: [
			"If something goes wrong with an order, our responsibility is limited to the amount you paid for it, except where the law does not allow this limit.",
		],
	},
	{
		id: "changes",
		title: "Changes and governing law",
		blocks: [
			"We may update these terms. The version in force when you place an order applies to that order; the date at the top shows the latest update.",
			"These terms are governed by the laws of the Federal Republic of Nigeria.",
		],
	},
]

export const PRIVACY: PolicySection[] = [
	{
		id: "who",
		title: "Who we are",
		blocks: [
			"Yudee's Atelier runs this website and is responsible for the personal information described here. This notice explains what we collect, why, who we share it with and your rights under the Nigeria Data Protection Act 2023.",
		],
	},
	{
		id: "collect",
		title: "What we collect",
		blocks: [
			{
				list: [
					"Account details: your name, email address and password. We store your password only in a scrambled (hashed) form that cannot be turned back into the password.",
					"Order details: your email, phone number, delivery address, the pieces you ordered, what you paid and the payment reference from Paystack.",
					"Things you choose to add: a profile photo, saved pieces, reviews, and whether you want our emails.",
					"Sign-in and security information: when you sign in we record your IP address and browser type with your session, and our bot protection checks the IP address of requests to protect sign-up, sign-in and checkout.",
				],
			},
			"We do not collect or store your card details; Paystack handles them.",
		],
	},
	{
		id: "use",
		title: "Why we use it",
		blocks: [
			{
				list: [
					"To take, make and deliver your order, and to send you order and account emails (needed to fulfil our contract with you).",
					"To keep accounts and payments secure and to prevent fraud (our legitimate interest).",
					"To send news about new pieces and events, only if you have opted in. You can opt out at any time (your consent).",
					"To keep records we are required to keep by law, such as for tax and accounting.",
				],
			},
		],
	},
	{
		id: "share",
		title: "Who we share it with",
		blocks: [
			"We do not sell your personal information. We share it only with services that help us run the shop, and only what each needs:",
			{
				list: [
					"Paystack, to process payments.",
					"The courier who delivers your order: your name, phone number and address.",
					"Our hosting, database and background-job providers (Vercel, Neon, Inngest), which store and process data for us.",
					"Google (Gmail), which sends our emails.",
					"Cloudinary, which stores images, including a profile photo if you add one.",
					"Arcjet, which provides our bot and abuse protection.",
				],
			},
			"Some of these providers process data outside Nigeria, for example in the United States or the European Union. We use providers that protect data to recognised standards.",
		],
	},
	{
		id: "storage",
		title: "Cookies and storage on your device",
		blocks: [
			{
				list: [
					"A sign-in cookie keeps you signed in for up to 7 days. It is needed for your account to work.",
					"Your bag and your music on/off choice are saved in your browser so they are still there when you come back.",
					"During checkout, a temporary key in your browser stops the same order being placed twice. It is cleared when you close the tab.",
				],
			},
			"We do not use advertising or tracking cookies.",
		],
	},
	{
		id: "retention",
		title: "How long we keep it",
		blocks: [
			"We keep your account until you ask us to delete it. We keep order records for as long as the law requires for tax and accounting, even if you delete your account. Sign-in sessions expire after 7 days.",
		],
	},
	{
		id: "security",
		title: "Keeping it safe",
		blocks: [
			"Information is sent over an encrypted (HTTPS) connection, passwords are hashed, and only our staff can see orders and customer details in our back office. No system is perfectly secure; if we learn of a breach that affects you, we will tell you and the regulator as the law requires.",
		],
	},
	{
		id: "rights",
		title: "Your rights",
		blocks: [
			"You can ask us to:",
			{
				list: [
					"give you a copy of the personal information we hold about you;",
					"correct anything that is wrong or out of date (you can also edit your profile yourself);",
					"delete your account and personal information, except records we must keep by law;",
					"stop using your information for a purpose you object to, or withdraw your consent to emails;",
					"send your information to you in a format you can reuse.",
				],
			},
			"To make a request, contact us (see below). We will reply within 30 days. If you are not satisfied with our answer, you can complain to the Nigeria Data Protection Commission.",
		],
	},
	{
		id: "children",
		title: "Children",
		blocks: [
			"Our shop is for adults. If you are under 18, please ask a parent or guardian to order for you.",
		],
	},
	{
		id: "changes",
		title: "Changes to this notice",
		blocks: ["We may update this notice. The date at the top shows the latest update."],
	},
]

/** Questions answered on the About page (and marked up as an FAQ for search engines). */
export const FAQ: { question: string; answer: string }[] = [
	{
		question: "How does ordering work?",
		answer:
			"Choose a piece and your size, then pay securely at checkout. We confirm your order by email, make your piece by hand and deliver it to the address you gave us.",
	},
	{
		question: "How do I choose my size?",
		answer:
			"Every size on a product page lists its measurements. Compare them with your own before ordering; once a piece is cut it cannot be changed to another size.",
	},
	{
		question: "How long does it take?",
		answer:
			"Each piece is made after you order, so making times depend on the piece. We keep you updated if yours will take longer than expected.",
	},
	{
		question: "How can I pay?",
		answer: "Payment is in Nigerian naira through Paystack. We never see or store your card details.",
	},
	{
		question: "Can I return a piece?",
		answer:
			"Because every piece is made for you, we cannot take returns for a change of mind or a size you chose. If there is a fault in how it was made, we will remake it or give you store credit.",
	},
	{
		question: "Where can I see new pieces and events first?",
		answer: "Follow us on Instagram. Shows, pop-ups and launches are also listed on our events page.",
	},
]
