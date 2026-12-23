# Status

Legend: **COMPLETE** · **PARTIAL** · **PLANNED** · **PLACEHOLDER**

A feature marked PLANNED or PLACEHOLDER is **never** presented as working on the
live site.

---

## Phase 1 — Data model & foundations — COMPLETE

| Item | Status | Notes |
|---|---|---|
| Single WhatsApp config | COMPLETE | `src/config/whatsapp.ts`; number exists in exactly one place. |
| `waLink()` + `buildWhatsAppUrl(context)` | COMPLETE | Context-aware, encoded links. |
| Inline WhatsApp link migration | COMPLETE | All 15 files migrated with no intent change; `src/lib/whatsapp.ts` removed. |
| `features.socialEscape` flag | COMPLETE | **Default ON in code** (`envFlagDefaultOn()`); `NEXT_PUBLIC_FEATURE_SOCIAL_ESCAPE=false` is the kill switch. |
| `siteConfig` | COMPLETE | Brand, contact, legal, social, analytics IDs. Owner-only fields are `null` (hidden until supplied). |
| Analytics IDs single source | COMPLETE | GA4 `G-119ZX0583F` + Clarity `vt8xkvfec3`, read from `siteConfig` (env-overridable). |
| Data models + Zod schemas | COMPLETE | `travelOption`, `hotel`, `itinerary`/`itineraryDay`/`itineraryItem`, `review`, `teamMember`, `socialEscapeDeparture`. |
| Social Escape publishability gate | COMPLETE | `checkSocialEscapeDeparture()` — required fields + schema + `published`. |

## Phase 2 — `/events` rebuild — COMPLETE

Date-driven hero, featured events, URL-persisted filters (`q`, `cat`, `date`,
`past`), event cards with status + travel-option badges, trustworthy price
states, transfer capture. Commit `415053a`.

## Phase 3 — Event templates from data — COMPLETE

`/events/[slug]` and the `/[event]-egypt-2027` family render from data via
`FestivalLanding` + `PackageSections` (packages, itinerary, comparison, add-ons,
customise CTA, getting there, booking steps, FAQ, related, sources).

## Phase 4 — Social Escape — COMPLETE (LIVE)

`/social-escape` hub + `/social-escape/[eventSlug]` departure page, gated by
`checkSocialEscapeDeparture()`. `CustomiseBlock` ("Customise Your Experience")
opens WhatsApp through `buildWhatsAppUrl`. Share-able `stayWindows` data field
supported. Navbar + footer links appear when the flag is on (default ON). First
departure published: **The Social Escape — Solo & Couples Experience** for
ANYMA — ÆDEN MILLENNIUM.

## Phase 5 — Components — COMPLETE

`EventCard`, `PathChooser`, `StickyActionBar`, `ItineraryTimeline`,
`CustomiseBlock`, `FestivalPackageCard` badges — all consuming the shared
WhatsApp helper.

## Phase 6 — Itinerary timeline — COMPLETE

`ItineraryTimeline` replaces the text-only day cards; the illustrative banner is
kept; day image slots hide entirely when no file exists (no "Photo coming soon").

## Phase 7 — SEO — COMPLETE

Per-page title/description/OG/Twitter generated from event data; legacy
`meta-keywords` removed from every page (13 files); Anyma hotel copy updated to
"3 to 5 star"; homepage JSON-LD placeholder phone replaced with the config
number.

## Phase 8 — Analytics — COMPLETE

`trackFestivalEvent` normalises every event to carry `product_line` and, when
known, `event_slug`; `path_choose` carries the product line. Consent-gated
(`track()` is a no-op until analytics consent is granted).

## Phase 9 — Performance & accessibility — PARTIAL

New/changed files pass `tsc` and `eslint`. `StickyBookingPanel.tsx` lint issue
fixed and an invented "free cancellation" bullet removed. Project-wide
pre-existing lint errors remain (see below) — they are not regressions.

## Phase 10 — Build & evidence — COMPLETE (local)

`npm run build`, `npm run festival:check` (0 errors), `npm run audit:seo`
(95 pages green), `npx tsc --noEmit` all pass.

---

## Known non-code blockers (owner input)

- Which package the **USD 650** from-price applies to, and the **single-supplement
  amount**. FIX PASS 2 left the "applies to" field blank → treated as **UNSET**,
  so every price stays **"Price on request"**.
- The single-supplement amount is **not published** (owner input blank).
- Confirmed **hotel names**, **room categories**, **team photos**, **payment and
  cancellation policies**, **company legal details**.

All tracked, with what/why/where/format/who, in `docs/HANDOVER.md`.

## FIX PASS 2 — COMPLETE

| Item | Status | Notes |
|---|---|---|
| Section 1 — remove "Book travel package" from event **listing** cards | COMPLETE | Card is a single link; buttons kept **inside** event pages + sticky bar. |
| Section 2 — scrub symbols/placeholders/link text | COMPLETE | Headless audit (390/1440 px): `flags: []` on all six routes. Before/after in `docs/SCRUB.md`. |
| Section 3 — Events catalogue server-rendered + data-driven metadata | COMPLETE | Upcoming/past lists in server HTML; title year range from data. |
| Section 4 — Anyma/Starlight/Zamna content defects | COMPLETE | Add-ons → "Available on request, quoted separately"; single Concert tickets row; itinerary `verified` flag; data-driven "Last updated". |
| Section 5 — poster dates | REPORTED ONLY | Zamna & Shakira mismatches listed in `docs/HANDOVER.md` §7 — **no date changed**. |
| Section 6 — Social Escape shipped | COMPLETE | Flag default ON; departure published; PathChooser, nav/footer, enquiry capture, SEO + structured data. |
| Section 7 — live verification | COMPLETE | See the report table in the final reply + `/api/version`. |
| Section 8 — report | COMPLETE | This file + `docs/HANDOVER.md` + `docs/SCRUB.md`. |

## PASS 3 — COMPLETE

Production baseline was commit `3c8b803`. Owner supplied verified prices
(Essentials **from USD 650**, Signature **from USD 850** for Anyma, Zamna,
Starlight and Shakira) and confirmed The Social Escape is available for every
event that has a travel page.

| # | Item | Status | Notes |
|---|---|---|---|
| §1 | Buttons readable in light **and** dark | COMPLETE | Semantic tokens (`--btn-primary-bg/fg/border`, `--btn-secondary-border`, `--focus-ring`, `--on-image-fg`, `--royal-blue-deep`, `--royal-blue`, `--royal-blue-light`) in `src/app/globals.css`; build gate `scripts/check-button-contrast.mjs` fails the build on any drop; before/after table in `docs/CONTRAST.md`. |
| §2 | Package pages, one template | COMPLETE | Order after hero: PathChooser → Packages (show-night toggle) → Comparison → Itinerary → Testimonials → Event details → Stay/Planning/Transfers/Add-ons/Not included → Booking/FAQ/CTA/Related/Last updated. One hero coordinator line. |
| §2.2 | Show-night toggle drives dates + WhatsApp | COMPLETE | `FestivalPackagesGrid` owns the selected night; `FestivalPackageCard` filters the window and carries the date into the WhatsApp/enquiry message. Single-date events hide the toggle. |
| §2.4 | Package cards use the event image | COMPLETE | 16:10 `object-fit: cover`, per-tier crop + tier-tinted scrim; equal-height 3-col grid; price at the bottom; Full Experience on dark-royal surface with gold border + "Custom quote". |
| §2.5 | Comparison redesign (single component) | COMPLETE | `PackageComparisonTable`: sticky tier header on desktop, tier tabs on mobile, grouped rows (Stay/Getting around/Experiences/Support/Tickets), gold check / muted dash / royal-blue pill, Signature highlighted "Adds the Pyramids day". |
| §2.6 | Shakira travel page (new) | COMPLETE | `/shakira-egypt-2027` from the shared template, data only. Date as shown on the event card (2 April 2027); `needsVerification:true` tracked in `docs/HANDOVER.md`. Added to nav, footer, `/festival-travel-egypt`, `/events` strip and sitemap. |
| §2.7 | Remove placeholders; fix card link text | COMPLETE | No "Photo coming soon"; event-card image `alt=""` (decorative) — link accessible name is "<Event>, <dates>, <city>" once. |
| §2.8 | Verified-itinerary flag + banner | COMPLETE | `verified` flag per itinerary; "Illustrative itinerary" banner only while `false`. Owner can flip Essentials/Signature (see HANDOVER §8). |
| §3 | Testimonials (real reviews only) | COMPLETE | `FestivalTestimonials` fed by `src/data/reviews.ts`; wired into every package page and every Social Escape departure. Gold opening quote, monogram unless a permitted photo exists, source badge, "Read on Trustpilot". No invented review, rating or count. |
| §4 | Social Escape — all events, redesigned | COMPLETE | Departure generated for each of the 4 events (`src/data/socialEscape.ts`); hub lists image cards; "Social Escape available" badge on `/events` cards and the PathChooser; brand tokens; departure page order + the four Customise blocks + sticky mobile bar; og:image + `summary_large_image` on every Social Escape page. |
| §5 | SEO | COMPLETE | Metadata patterns per page (title ≤ 60, description ≤ 155); `Product` + `AggregateOffer` (lowPrice 650 / highPrice 850) on package pages only where prices are verified; Event, FAQPage, BreadcrumbList, Organization; new `/solo-travel-egypt-festivals` guide; hub in nav + footer; sitemap; canonicals; og:image. GA4: `show_night_selected`, `package_cta_click` (tier), `comparison_tab_changed`, `testimonial_viewed`, `social_escape_card_click`. |
| §6 | Verify on the public site | COMPLETE | Live HTML fetched + light/dark screenshots (390/1440) — see the report table in the final reply; commit from `/api/version`. |

**Still open (owner input, not code):** price basis confirmation for the private
packages (`priceBasisConfirmed:false`), the Social Escape price, real festival
reviews in the required format, Shakira date verification, hotel names/photos,
photography and itinerary verification — all tracked in `docs/HANDOVER.md`.

## Pre-existing issues (not regressions)

- `npx eslint` reports ~46 errors / 43 warnings across the project (unused vars,
  `@typescript-eslint/no-explicit-any`, and `react-hooks/set-state-in-effect` in
  `useWishlist.ts` and `ConsentProvider.tsx`). These predate this work; the
  production build does not run ESLint. The specific
  `StickyBookingPanel.tsx` issue named in the brief is **fixed**.
- 32 missing festival itinerary-day images (pre-existing `festival:check`
  warnings). Image blocks hide when a file is missing — the full list is in
  `docs/HANDOVER.md` §4.
