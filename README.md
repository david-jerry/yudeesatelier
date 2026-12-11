# Yudee's Atelier

The online store and back office for **Yudee's Atelier**, a Nigerian clothing studio that
makes every piece to order. Customers browse the collection, choose a size and pay in
naira; the studio runs products, orders, reviews and customer requests from one dashboard.

**Live:** [www.yudeesatelier.shop](https://www.yudeesatelier.shop) · Designed and built by
[Bytestream Innovators](https://bytestreaminnovators.ltd)

![Yudee's Atelier home page on desktop: the 3D dress form beside the headline "Cut to order, finished by hand"](docs/screenshots/home-desktop.jpg)

---

## Screenshots

Captured from the live site. Click any image for full size; tablet captures are in
[`docs/screenshots`](docs/screenshots).

### Desktop

| Shop | Product |
|---|---|
| [![Shop page with filters and product grid](docs/screenshots/shop-desktop.jpg)](docs/screenshots/shop-desktop.jpg) | [![Product page with gallery and size selector](docs/screenshots/product-desktop.jpg)](docs/screenshots/product-desktop.jpg) |
| **About** | **Home** |
| [![About page with the 3D dress form and measurement callouts](docs/screenshots/about-desktop.jpg)](docs/screenshots/about-desktop.jpg) | [![Home page hero](docs/screenshots/home-desktop.jpg)](docs/screenshots/home-desktop.jpg) |

### Mobile

| Home | Shop | Product | About |
|---|---|---|---|
| [![Home on a phone](docs/screenshots/home-phone.jpg)](docs/screenshots/home-phone.jpg) | [![Shop on a phone](docs/screenshots/shop-phone.jpg)](docs/screenshots/shop-phone.jpg) | [![Product on a phone](docs/screenshots/product-phone.jpg)](docs/screenshots/product-phone.jpg) | [![About on a phone](docs/screenshots/about-phone.jpg)](docs/screenshots/about-phone.jpg) |

---

## What it does

### For customers

- An editorial storefront: a 3D dress form (three.js) that turns and unwraps its ribbon
  as you scroll, GSAP text and image reveals, and an optional ambient soundtrack.
- Shop with search, category and size filters and an in-stock switch. Filters live in
  the URL, so any filtered view can be shared. Results load page by page.
- Product pages with a gallery, size chips (sold-out sizes are struck through), reviews,
  wishlist and related pieces.
- A bag drawer and a one-page checkout that hands off to Paystack, then a confirmation page
  that shows the result the server verified, not what the browser claims.
- Accounts with email verification, password reset, passkeys and multiple sessions.
  Guests can check out without an account.
- Emails at every step: receipt when payment is confirmed, "on its way" when shipped,
  "arrived" when delivered. Replies go to the studio's support inbox.
- Events, about, privacy and terms pages; structured data, sitemap and `llms.txt` for
  search engines and AI assistants.

### For the studio

- Dashboard for products (rich-text descriptions, Cloudinary image uploads, size
  variants and stock), orders (processing → shipped → delivered), reviews (approve, hide,
  delete), customer requests (bulk orders), users and wishlists.
- An email to the studio inbox for every paid order.
- Staff-only areas protected on the server, not just hidden in the UI.

---

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Server Actions), React 19, TypeScript (strict) |
| UI | Tailwind CSS v4, shadcn/ui, sonner toasts, react-hook-form + zod |
| Motion and 3D | GSAP + ScrollTrigger, three.js (procedural scene, no model files) |
| Client data | TanStack Query (queries, infinite lists, mutations), zustand for UI-only state |
| Database | PostgreSQL through Drizzle ORM |
| Cache, locks | Redis (ioredis): tag-based caching, distributed locks |
| Auth | better-auth (email + password, passkeys, multi-session), bcrypt hashing |
| Payments | Paystack (NGN), server-side verification and signed webhooks |
| Background jobs | Inngest: order emails, bulk email, expired-order cleanup cron |
| Email | Resend with React Email templates |
| Media | Cloudinary (signed direct uploads) |
| Protection | Arcjet (rate limits, bot detection, email validation, shield) |
| Monitoring | Structured logging (winston) with error alerts to Telegram |
| Testing and CI | Playwright end-to-end tests; GitHub Actions (typecheck, lint, build) |
| Hosting | Vercel |

---

## How payments stay correct

Money and stock are where a store can't be allowed to be wrong: a double click, a
dropped connection or a retried webhook must never charge twice, sell stock that isn't
there, or lose an order that was paid. These rules apply throughout the code.

### 1. The server is the only source of truth for money

The browser sends only *what* is being bought (product, size, quantity) and where to
deliver it. Prices, totals and stock are read from the database inside the server
action. Amounts are handled as integer kobo, never floats, and stored as
`numeric(10,2)`.

### 2. Idempotency: one key per checkout intent

Every order attempt carries an **idempotency key**, made in the browser with
`crypto.randomUUID()` and tied to the contents of the bag. Retries, double clicks and
page reloads all reuse the same key; a changed bag gets a new one.

On the server, three layers make a repeated request return the *original* order rather
than create a second:

1. A **Redis lock** on `checkout:<key>` serialises concurrent requests with that key.
2. The order is looked up by key first. If it exists, its result is returned as is.
3. A **unique index** on `order.idempotency_key` is the backstop. If two requests still
   race past the lock, the database rejects the second insert and it returns the first
   order.

The server also stores a **fingerprint of the bag**. Reusing a key with different contents
is refused instead of silently returning the wrong order.

The same idea runs through the rest of the flow:

- **Payment confirmation** is idempotent: an order already paid is returned unchanged.
- **Emails** are sent from Inngest steps with Resend idempotency keys
  (`order-paid/<orderId>/customer`, `order-status/<orderId>/shipped`). The Inngest events
  carry ids too, so a retried job never emails a customer twice.

### 3. No race conditions on stock

Stock is reserved when the order is created, **in the same transaction**, with one
guarded statement:

```sql
UPDATE product SET stock = stock - n
WHERE id = ... AND stock >= n
```

The number of updated rows is checked. If any product is short, the whole order is rolled
back and the customer sees which piece sold out. Stock is never read in one step and
written in another.

Every status change is a **guarded update** (`WHERE status = 'pending'`). Releasing
stock and moving the order out of `pending` happen in the same statement, so stock can
never be returned twice.

### 4. Payments are confirmed on the server

```text
Checkout ──► create order (pending, stock reserved) ──► Paystack payment page
                                                            │
             ┌──────────────────────────────────────────────┴──────────────┐
             ▼                                                              ▼
   Customer returns to /checkout/confirm                 Paystack webhook (signed)
             │                                                              │
             └──────────────► finalizePayment(reference) ◄──────────────────┘
                                 │  Redis lock per reference
                                 │  verify with Paystack's API
                                 │  check reference, amount and currency
                                 ▼
                    pending → paid (guarded update) ──► order/paid event
                                                          ├─ receipt to customer
                                                          └─ alert to studio
```

- A payment counts only after the server calls Paystack's **verify** API and the
  reference, **amount** and **currency** all match the order. A mismatch is never
  marked paid: it is held for review and raises an alert.
- The confirm page and the webhook call the **same** idempotent function, so it
  doesn't matter which arrives first, or whether both do.
- The webhook checks Paystack's `x-paystack-signature` (HMAC-SHA512 of the raw body) with
  a timing-safe comparison before reading anything.
- Webhook replies are deliberate: final problems (an unknown reference) return 200 so
  Paystack stops retrying; temporary ones return 500 so it tries again.
- Only the call that actually moves an order to paid queues its emails.

### 5. Abandoned and late payments

- An **Inngest cron** runs every 10 minutes. Unpaid orders older than 30 minutes are
  checked with Paystack first (a payment whose webhook went missing is still honoured).
  Only then is their stock released.
- A payment that arrives *after* its reservation expired is still recorded as paid. Stock
  is taken again where possible, and staff are alerted to check it by hand.

---

## Security

- **Authorisation first.** Every server action calls `requireUser()` or `requireStaff()`
  before anything else. Actions validate their input with a shared zod schema before
  touching the database.
- **Locked privilege fields.** Fields that grant rights (`isAdmin`, `isStaff`,
  `isBanned`) can never be set from sign-up or profile input.
- **Accounts.** Email verification is required, sessions are revoked on password
  reset, and passwords are hashed with bcrypt. Sensitive values are encrypted with
  AES-256-GCM (scrypt-derived keys, rotation-ready).
- **Abuse protection (Arcjet).** Sign-up and sign-in are rate-limited per user or IP,
  bots are refused on the auth API, and disposable, invalid or undeliverable email
  addresses are rejected. Every block returns a message the form can show.
- **HTTP hardening.** A Content-Security-Policy that allows only the hosts the store
  uses, `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `nosniff`, a strict referrer
  policy and a locked-down permissions policy. HSTS is on, and the `X-Powered-By`
  header is removed.
- **Secrets.** Read in one place (`config.ts`). A missing secret stops the production
  build instead of running with a fallback. The Paystack client and other secret-holding
  modules refuse to load in the browser.
- **Cache safety.** Cached data is grouped by tag and invalidated by tag, and Redis
  `KEYS` is never used.

---

## Monitoring

- Uncaught server errors (pages, route handlers, server actions), error-level logs and
  browser crashes are sent to the team's **Telegram** channel. Each alert includes the
  route, request, stack, environment and commit.
- Browser crash reports go through a rate-limited, size-capped endpoint, so they can't be
  used to flood the channel. A repeat of the same alert is held back for 5 minutes.
- If production ever boots with a Paystack **test** key, a critical alert fires at
  startup.

---

## CI/CD

- **GitHub Actions** runs on every push and pull request: typecheck, lint, schema
  creation on a throwaway Postgres + Redis, and a production build.
  Merge only when it passes.
- **Commit policy check** rejects commits in a push or pull request that carry
  AI-assistant attribution trailers.
- **Vercel** deploys `main` to production and every branch to a preview. If a required
  secret is missing, the build fails and the live site keeps running the previous
  version.
- **Playwright** end-to-end tests cover the storefront, the bag, checkout validation, the
  music control, the phone menu, shop filters and the 404 page (`pnpm test:e2e`).

---

## Getting started

Requirements: Node 22+, pnpm 10, PostgreSQL and Redis running locally.

```bash
pnpm install
cp .env.example .env.local   # fill in the values; every setting is described there
pnpm generate && pnpm migrate
pnpm dev --port 3100         # http://localhost:3100
pnpm inngest                 # background jobs, in a second terminal
```

| Command | What it does |
|---|---|
| `pnpm dev` | Development server |
| `pnpm typecheck` | TypeScript, must pass before every commit |
| `pnpm lint` | ESLint |
| `pnpm build` / `pnpm start` | Production build and server |
| `pnpm generate` / `pnpm migrate` | Write and apply database migrations |
| `pnpm test:e2e` | Playwright end-to-end tests |

**Paystack dashboard settings (live):**

- Callback URL: `https://www.yudeesatelier.shop/checkout/confirm`
- Webhook URL: `https://www.yudeesatelier.shop/api/paystack/webhook`

---

## Project layout

```text
app/              routes: (store) storefront, dashboard, auth, api (auth, paystack, inngest)
actions/          server actions ("use server"): authorise, validate, then call services
db/models/        Drizzle schema
db/services/      checkout, payments and order emails: the money logic lives here
components/       ui (shadcn), store, brand, three (3D scene), emails (React Email)
lib/              config access, Paystack, Redis, mailer, Telegram alerts, validation
inngest/          background jobs: order emails, bulk email, expired-order cleanup
tests/e2e/        Playwright tests
```

`DESIGN.md` holds the visual system.
