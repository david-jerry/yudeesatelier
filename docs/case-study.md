---
# Fields match a case-study entry on the Bytestream website (packages/shared/src/work.ts).
id: yudees-atelier
slug: yudees-atelier
title: Yudee's Atelier
subtitle: An online store and back office for a Nigerian made-to-order clothing studio, taking payments in naira.
tags: [E-commerce, Full-stack, Product Design, Payments]
heroWordmark: YUDEE'S ATELIER
heroHeadline: A boutique you can step into from your phone.
heroDescription: We designed and built the online home of Yudee's Atelier, a Nigerian clothing studio that makes every piece to order. A storefront with a 3D dress form at its centre, payment in naira through Paystack, and a dashboard the studio runs every day.
heroTags: [E-commerce, Next.js 16, Paystack, Live at yudeesatelier.shop]
liveUrl: https://www.yudeesatelier.shop
clientCategory: E-commerce platform
clientLocation: Nigeria
# Gallery files, named <page>-<device>.jpg (desktop 1440×900, tablet 834×1112, phone 780×1688):
gallery: [home, about, shop, product]
galleryPath: docs/screenshots
# The Bytestream site currently lists this client as locked ("Protected under NDA").
# Confirm the client is happy to be shown before switching it to public.
locked: true
---

# Yudee's Atelier

**A boutique you can step into from your phone.**

We designed and built the online home of Yudee's Atelier, a Nigerian clothing studio that
makes every piece to order: a storefront with a 3D dress form at its centre, payment in
naira through Paystack, and a dashboard the studio runs every day.

**Live at [www.yudeesatelier.shop](https://www.yudeesatelier.shop)**

![The Yudee's Atelier home page: a 3D dress form wrapped in a satin ribbon beside the headline "Cut to order, finished by hand"](screenshots/home-desktop.jpg)

## The brief

Yudee's Atelier measures, cuts and finishes every garment by hand. The studio needed more
than a product list. It wanted a shop that feels like walking into the atelier, lets
customers in Nigeria pay in naira with confidence, and gives a small team one place to
manage products, orders and customers without touching code.

It also had to be dependable where it matters most. A double tap, a dropped connection or
a slow payment confirmation must never charge a customer twice, sell a piece that is no
longer there, or lose an order that was paid.

## What we built

- **An editorial storefront.** A three-dimensional dress form, the studio's own logo,
  turns and unwraps its ribbon as you scroll. The About page marks bust, waist and hip
  on the form, the way a tailor would. Quiet, monochrome pages let the clothes carry the
  colour, with an optional ambient soundtrack.
- **Shopping that just works.** Search, category, size and price filters with an
  in-stock switch; any filtered view can be shared as a link. Product pages with
  galleries, clear size choices, reviews and a wishlist, then a bag drawer and a one-page
  checkout.
- **Payment in naira.** Checkout hands off to Paystack, and the order is confirmed only
  after our server has checked the payment with Paystack directly.
- **Emails at every step.** A receipt when the payment is confirmed, an "on its way"
  email when the order ships, an "arrived" email on delivery. Every reply reaches the
  studio's support inbox, and the studio gets an alert for each new paid order.
- **A dashboard for the studio.** Products with photos, sizes and stock; orders moving
  from processing to shipped to delivered; reviews to approve or hide; bulk-order
  requests; customers and wishlists.
- **Accounts.** Customers can sign up with email or use a passkey, and guests can check
  out without an account.

## How we built it to be trusted with money

**Prices come from the server.** The browser says what is being bought. The price, total
and stock are always read from the database, never taken from the page.

**One order per intent.** Every checkout attempt carries a unique key. If a customer taps
"Pay" twice, refreshes, or their connection drops and retries, the same key returns the
same order instead of creating a second. A lock, a database constraint and a check on the
bag's contents stand behind that key.

**No overselling.** Stock is reserved in the same step that creates the order, and only
if enough is left. Two people buying the last dress at the same moment cannot both get
it. Unpaid orders give their stock back after 30 minutes, but only after a final check
with Paystack, so a payment that arrived late is never lost.

**Payments verified at the source.** An order counts as paid only when Paystack confirms
the amount, the currency and the reference. Paystack's notifications are signature-checked,
and whichever arrives first, the customer's return or Paystack's notice, both settle the
order the same way, exactly once.

**Protected and watched.** Sign-up and sign-in are rate-limited and screened for bots and
throwaway email addresses. The site sends strict security headers. Any error, on the
server or in a customer's browser, is reported to the team's Telegram channel within
seconds, with what is needed to fix it.

## How we work

Every change goes through automated checks before it ships: type checking, code linting
and a full production build. End-to-end tests drive a real browser through the shop,
the bag and checkout. Production secrets are required up front: if one is missing, the
new version refuses to go live and the current site keeps running.

## By the numbers

- **29** pages across the storefront, accounts and studio dashboard
- **164** components on one shared design system
- **18** database tables
- **8** email templates, sent from background jobs that retry safely
- **47** commits over nine months, from March to December 2026

## Screenshots

| Shop | Product |
|---|---|
| ![Shop page with filters and products](screenshots/shop-desktop.jpg) | ![Product page with gallery and sizes](screenshots/product-desktop.jpg) |

| Home | Shop | Product | About |
|---|---|---|---|
| ![Home on a phone](screenshots/home-phone.jpg) | ![Shop on a phone](screenshots/shop-phone.jpg) | ![Product on a phone](screenshots/product-phone.jpg) | ![About on a phone](screenshots/about-phone.jpg) |

## Outcome

Yudee's Atelier now has a shop that looks like the studio and works like a business
system. Customers browse, choose a size and pay in naira on any phone, and are kept
informed until their piece arrives. The team runs the catalogue and every order from one
dashboard, with alerts the moment anything needs attention.

See it live at [www.yudeesatelier.shop](https://www.yudeesatelier.shop).

## Stack

Next.js 16 · React 19 · TypeScript · Tailwind CSS · shadcn/ui · GSAP · three.js ·
PostgreSQL · Drizzle ORM · Redis · better-auth · Paystack · Resend · Inngest ·
Cloudinary · Arcjet · Vercel · GitHub Actions · Playwright
