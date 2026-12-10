# Yudee's Atelier — Design System

Monochrome, editorial, quiet. The clothes carry the colour; the interface never does.
Layout borrows the discipline of a luxury menswear catalogue: a strict 12-column grid,
condensed display type, small mono labels, lots of air, thin rules instead of boxes.
The identity (name, mark, copy, imagery, 3D scene) is Yudee's own.

## 1. Brand

**Mark.** A dress form (the tailor's mannequin from the original Yudee's logo) drawn as
a single monoline, wrapped by one ribbon stroke that also reads as a "Y". Files live in
`public/brand/`:

| File | Use |
|---|---|
| `mark.svg` | the dress-form monogram alone: favicon, app icon, loaders, 3D scene reference |
| `wordmark.svg` | `YUDEE'S ATELIER` set in the display face with tracked caps |
| `lockup.svg` | mark + wordmark side by side, for the header and emails |

All brand SVGs use `currentColor`, so they work on ink and on paper. Never recolour
the mark, add effects, or set the wordmark in another font. Clear space: the height of
the "Y" on every side. Minimum size: mark 16px, lockup 120px wide.

The original purple logo (`public/logo.png`) is kept for reference only.

**Voice.** Short, declarative, warm. Name the craft ("cut to order", "finished by hand").
No tech jargon in customer copy ("sequence", "protocol", "archive sync" are banned).
Buttons say what happens: "Add to bag", "Checkout", "Pay ₦48,000".

## 2. Colour

Monochrome base with one brand pink (client request, December 2026) and one
functional red. Defined as CSS variables in `app/globals.css` and mapped onto the shadcn
tokens: `--primary` is rose, `--accent` is blush.

| Token | Value | Role |
|---|---|---|
| `--ink` | `#0B0B0B` | text, dark sections |
| `--paper` | `#F5F3EF` | page background (warm off-white, never pure white) |
| `--bone` | `#E9E5DE` | image placeholders, subtle fills |
| `--graphite` | `#6E6A64` | secondary text, captions |
| `--line` | `#0B0B0B1F` | 1px rules and borders |
| `--rose` | `#B83A6B` | **primary**: primary buttons, active states, focus rings, links on hover, selection |
| `--rose-light` | `#EC8FB3` | primary on dark (ink) sections, with ink text (8.6:1) |
| `--blush` | `#F3D6E0` | accent: hovered rows, selected items, soft highlights |
| `--signal` | `#B3261E` | errors and sold-out only |

Pink is an accent, not a wash: use it for the one action that matters on a screen and
for active/selected state. Large areas stay paper or ink. Text on rose is paper (4.9:1,
use 14px+ or bold); never put graphite text on rose.

Dark sections (hero, footer, about) invert: background `--ink`, text `--paper`,
rules `#F5F3EF26`, primary `--rose-light`. Contrast: body text ≥ 7:1, captions ≥ 4.5:1.

## 3. Type

Loaded with `next/font/google` in `app/layout.tsx`.

| Role | Face | Setting |
|---|---|---|
| Display | **Bebas Neue** | uppercase, `letter-spacing: 0.01em`, line-height 0.9, sizes `clamp(56px, 11vw, 200px)` for hero, 48–72px for section titles |
| Heading | **Wix Madefor Display** 500–600 | product names, section intros, 20–32px, tight leading |
| Body | **Inter** 400/500 | 14–16px, line-height 1.6, max 68ch |
| Label | **Geist Mono** 400 | uppercase, 11–12px, `letter-spacing: 0.08em`: nav, prices, sizes, SKUs, breadcrumbs, counters |

Tailwind utilities: `font-display`, `font-heading`, `font-sans`, `font-mono`, plus the
`.label` class (mono, 11px, uppercase, tracked, graphite).

## 4. Grid and spacing

- 12 columns, max content width 1440px. Gutter 24px desktop, 16px mobile. Page margin
  `clamp(16px, 4vw, 48px)`.
- Spacing scale (px): 4, 8, 12, 16, 24, 32, 48, 64, 96, 160. Sections are separated by
  96–160px; nothing in between.
- Thin rules (`border-[--line]`) separate regions. No shadows, no rounded cards. Radius
  is 0 everywhere except pills (size chips, the music control): 999px.

| Breakpoint | Columns | Product grid |
|---|---|---|
| < 640 | 4 | 2 across |
| 640–1024 | 8 | 3 across |
| ≥ 1024 | 12 | 4 across (shop), 3 across (related) |

## 5. Components

Every component is built from shadcn primitives and lives in one place.

- **Header** (`components/store/SiteHeader.tsx`): three zones on one 64px row. Left: menu
  links (Shop, New, About). Centre: lockup. Right: search, account, bag count
  (`BAG (2)` in mono). Transparent over the hero, solid paper after 80px of scroll.
  Mobile: menu becomes a full-height `Sheet`.
- **Product card** (`components/store/ProductCard.tsx`): 4:5 image on bone, second
  image cross-fades on hover. Below: name (heading 15px), price (mono). Wishlist heart
  top-right. "Sold out" label in signal. No borders, no buttons on the card.
- **Size selector**: row of square mono chips (48px). Selected = ink fill. Unavailable
  = struck through and disabled.
- **Bag drawer** (`components/store/BagSheet.tsx`): right `Sheet`, 440px. Line items
  with 4:5 thumbnail, size, quantity stepper, remove. Sticky footer: subtotal, note
  "Delivery calculated at checkout", full-width ink "Checkout" button.
- **Filters** (`components/store/FilterSheet.tsx`): left `Sheet` on mobile, sticky
  column on desktop. Category list, size chips, price range slider. URL search params
  are the source of truth so filtered views can be shared.
- **Buttons**: primary = rose fill, paper text, mono label, 52px tall, square. Secondary
  = 1px ink outline. Text links = underline on hover, offset 4px.
- **Accordion** for product details, size & fit, delivery & returns.
- **Toasts**: sonner, bottom-centre, ink background, mono text.
- **Empty and error states**: one display-type line, one sentence, one action.

## 6. Pages

| Route | Anatomy |
|---|---|
| `/` | 3D hero (dress form, ribbon drape) pinned for one screen; scroll rotates the form and unwraps the ribbon. Then: "New in" 4-up row, an editorial split (image + statement), category tiles, the atelier story strip, newsletter, footer. |
| `/shop` | Title row (display) + result count. Filters column (3 cols) + grid (9 cols). Load more with `useInfiniteQuery`. |
| `/shop/[slug]` | Breadcrumb. Gallery 7 cols (vertical stack desktop, swipe carousel mobile), info 5 cols sticky: name, price, size selector, Add to bag, wishlist, accordion. Then "You might also like" (same tag, 4-up). |
| `/checkout` | Two columns: form (contact, delivery address) 7 cols; summary 5 cols sticky. One "Pay ₦…" button. |
| `/checkout/confirm` | Server-verified result: confirmed / pending / failed, order number, next steps. |
| `/about` | Dark hero statement, founder story, process in three numbered steps, image band. |
| `not-found`, `error` | Display-type code, one line, links back to shop. |

## 7. Motion

GSAP + ScrollTrigger only, set up through `useGSAP` so it cleans up on unmount.

- Easing: `power3.out` for entrances, `none` for scrubbed scroll. Durations 0.6–0.9s.
- Text reveals: lines slide up from a clipped mask, 60ms stagger.
- Images: scale from 1.08 to 1 while scrolling into view (scrubbed).
- The 3D hero is scrubbed to scroll; it idles with a slow turn when not scrolled.
- Page transitions are cross-fades. No bounce, no spin, no parallax on text.
- `prefers-reduced-motion`: all scroll effects are off, the 3D scene renders one still
  frame, reveals are instant.

## 8. 3D scene

`components/three/AtelierScene.tsx`. Procedural: no model files.

- A dress form made with `LatheGeometry` from a torso profile, on a turned wooden stand,
  in a matte ink material. A fabric ribbon (`TubeGeometry` on a helix, flattened) wraps
  the form: this is the mark's ribbon, in 3D.
- Lighting: one soft key light, a rim light, an environment gradient. Monochrome only.
- Scroll: rotate the form 0 → 220°, unwrap the ribbon (draw range), dolly the camera in.
- Performance: device pixel ratio capped at 1.75, pause rendering when off screen or the
  tab is hidden, dispose of everything on unmount. Static fallback image when WebGL is
  unavailable.

## 9. Sound

Ambient background track (`public/audio/atelier-theme.mp3`). Off by default; browsers
block autoplay anyway. A pill in the bottom-left corner shows a small equaliser and
"Sound on / off". Choosing off hides the pill to a 32px dot; the choice is saved in
`localStorage` and respected on every page. Volume fades in and out over 600ms, and the
track pauses while the tab is hidden.

## 10. Imagery

Product photos are 4:5, shot on a plain light ground, garment centred. Editorial images
are allowed full-bleed. Always use `next/image` with `sizes`, a bone placeholder colour
and explicit aspect ratio. No stock photos of other brands' products.
