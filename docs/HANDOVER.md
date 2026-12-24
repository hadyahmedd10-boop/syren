# Handover — what the owner must still provide

This document lists everything Syren still needs **from you** before more of the
site can be published, plus a full inventory of placeholders, unverified claims,
incomplete features and launch blockers.

Nothing in this list has been invented or filled in by the build. Where data is
missing the site hides the element or shows an honest state ("Price on request",
"Confirmed in writing before payment") — it never guesses.

Legend: **Mandatory** = the feature cannot go live without it · **Optional** =
improves the page but is not required.

---

## 1. Content & decisions you must provide

| # | What | Why | Where it appears | Mandatory? | Format | Who |
|---|---|---|---|---|---|---|
| 1 | **Which package the USD 650 from-price applies to** (e.g. "Essentials, Anyma", or "NOT DECIDED") | A price may only be shown on a package it is confirmed for. Until this is set, every price shows "Price on request". | `fromPrice.appliesTo` in the package data → package cards, `StickyBookingPanel`, event pages | Mandatory to show any price | Package name + event slug | Owner |
| 2 | **Single-supplement amount** (USD per person) or "do not publish" | Travelling solo may add a supplement; we cannot state it until you confirm. | Package notes / price basis line | Optional (if "do not publish", it stays hidden) | Amount in USD, e.g. `120` | Owner |
| 3 | **Social Escape stay windows** (check-in / check-out, nights) | The Social Escape is now **published** from the official show dates only. Departure and arrival dates were **not supplied**, so the page shows "Arrival and departure dates confirmed when you enquire". Adding windows upgrades that line to real check-in/check-out dates. | `stayWindows` in `src/data/socialEscape.ts` → Social Escape departure page | Optional — the departure publishes without it | `{ checkIn: "YYYY-MM-DD", checkOut: "YYYY-MM-DD", nights: N }` per departure | Owner |
| 4 | **Confirmed hotel names + room categories** | We only name hotels once confirmed for those dates. Until then we show "3 to 5 star, matched to your preference" and quote on enquiry. | Package inclusions, hotel-area guidance, FAQ "Which hotel will I stay in?" | Optional (honest state ships without them) | Hotel name, star rating, area, room type | Owner |
| 5 | **Real photography** (hero, event, itinerary-day, room images) | No stock or AI images are used. Placeholders were removed; image slots hide when empty. | See §4 missing-image list | Optional but strongly recommended | JPG/WebP, 1600×900+ hero, 4:3 day cards | Owner / photographer |
| 6 | **Festival reviews / testimonials** | Reviews are shown only when they are real and supplied. We never write or edit them. | `/reviews`, festival pages | Optional | Author, date, body, optional source link | Owner |
| 7 | **Payment & cancellation policy text** | There is **no fake payment**. Booking is enquiry → WhatsApp reply → written approval → payment → confirmations. Refunds are "confirmed in writing before payment" until policy text exists. | `/terms`, `/privacy`, booking section | Mandatory before any paid flow | Policy document text | Owner |
| 8 | **Legal entity details** (registered name, company registration no., VAT no., registered address, phone) | Required for the footer / legal pages / schema.org. Fields are `null` and hidden today. | Footer, `/terms`, `/privacy`, homepage JSON-LD | Mandatory for launch compliance | Strings | Owner |
| 9 | **Analytics IDs** (confirm GA4 + Clarity) | Analytics IDs read from `siteConfig` (env-overridable). Defaults are the live IDs; confirm they are correct and set as env vars in production. | `src/data/site.ts`, loaded by `src/lib/analytics.ts` | Confirm only | GA4 `G-XXXXXXX`, Clarity project id | Owner |
| 10 | **Enquiry destination** (where enquiries land) | Enquiries POST to the existing endpoints (`/api/notify/booking`, `/api/notify/contact`, `/api/notify/quote`). Confirm the destination inbox / Brevo list is the intended one. | Enquiry sheet, contact form, quote form | Confirm only | Inbox / list id | Owner |

---

## 2. Launch blockers (cannot publish without these)

1. **Private-package price basis** — the owner supplied the price *amounts*
   (Essentials from USD 650, Signature from USD 850) but **not the basis**.
   `priceBasisConfirmed` is therefore `false` on every private package, and the
   cards show "Starting from USD 650 per person" + "Final price confirmed in
   writing before payment" with **no** "2 sharing" / "single supplement" wording.
   Confirm the basis (per person, 2 sharing) and the single-supplement amount to
   turn the wording on. See §10.
2. **Single-supplement amount** — **not published** (owner input blank → "do not
   publish"). The Social Escape states only "a single supplement may apply".
3. **Social Escape price** — **not supplied**, so every Social Escape departure
   reads **"Price on request"**. Confirm a price (and its basis) to publish it.
4. **Legal entity details** — footer/legal pages show only what is supplied.
   (Item 8 above.)
5. **Payment & cancellation policy text** — needed before any payment step is
   presented. (Item 7 above.)

> Note: the **Social Escape departure is no longer a blocker.** It publishes by
> design from the official show dates with "Arrival and departure dates
> confirmed when you enquire"; stay windows, hosts and group size are **not**
> required. It is available for **all four** events that have a travel page
> (Anyma, Zamna, Starlight, Shakira). See §5.

---

## 3. Feature inventory

| Feature | State | Notes |
|---|---|---|
| Single WhatsApp config | COMPLETE | `src/config/whatsapp.ts`; number defined once. |
| `buildWhatsAppUrl(context)` | COMPLETE | Context-aware, encoded message; used by enquiry, PathChooser, Social Escape, transfer choice. |
| `/events` hub (date-driven hero, URL filters, event cards, PathChooser) | COMPLETE | Filters kept in the URL (`q`, `cat`, `date`, `past`). |
| Event travel pages (`/events/[slug]`, `/[event]-egypt-2027`) | COMPLETE | Built from data; 11-section body via `FestivalLanding` + `PackageSections`. |
| PathChooser on Anyma / Starlight / Zamna travel pages | COMPLETE | "Choose Your Way to Experience Egypt". |
| Itinerary timeline + illustrative banner | COMPLETE | `ItineraryTimeline` replaces text day cards; empty image slots hidden. |
| Per-page SEO metadata (title/description/OG/Twitter) | COMPLETE | Generated from event data; legacy `meta-keywords` removed site-wide. |
| Analytics `event_slug` + `product_line` | COMPLETE | Normalised in `src/lib/track.ts`; `path_choose` carries product line. |
| Social Escape hub `/social-escape` | COMPLETE (LIVE) | Published from the official show dates; lists every departure that passes the gate; noindex only if the kill switch is set. |
| Social Escape departure `/social-escape/[eventSlug]` | COMPLETE (LIVE) | First departure: ANYMA — ÆDEN MILLENNIUM. Required-fields gate passed; missing price shows "Price on request". |
| Hotels data | PLACEHOLDER | Empty until real, confirmed hotels are supplied. |
| Team data | PLACEHOLDER | Empty until real team assets are supplied. |
| Reviews / testimonials | PLACEHOLDER | Shown only when real reviews are supplied. |
| Payment / live booking | NOT IMPLEMENTED (by design) | Booking is enquiry-led; no online payment or live availability. |

---

## 4. Missing photography (32 `festival:check` warnings)

All 32 are itinerary-day images referenced by data but not present on disk. Each
image slot is **hidden** until the file exists — no "Photo coming soon"
placeholder is shown publicly. Upload to the exact path to publish.

**anyma-pyramids** (`public/images/festival-travel/anyma-pyramids/`)
- `essentials/day-01-arrival.jpg` · `essentials/day-02-free-day.jpg` · `essentials/show-night-01.jpg` · `essentials/departure.jpg`
- `signature/day-01-arrival.jpg` · `signature/day-02-pyramids.jpg` · `signature/show-night-01.jpg` · `signature/departure.jpg`

**starlight-festival-2027** (`public/images/festival-travel/starlight-festival-2027/`)
- `essentials/day-01-arrival.jpg` · `essentials/show-night-01.jpg` · `essentials/show-night-02.jpg` · `essentials/rest-day.jpg` · `essentials/departure.jpg`
- `signature/day-01-arrival.jpg` · `signature/show-night-01.jpg` · `signature/show-night-02.jpg` · `signature/day-04-pyramids.jpg` · `signature/departure.jpg`

**zamna-giza-2027** (`public/images/festival-travel/zamna-giza-2027/`)
- `essentials/day-01-arrival.jpg` · `essentials/show-night-01.jpg` · `essentials/show-night-02.jpg` · `essentials/show-night-03.jpg` · `essentials/free-day-05.jpg` · `essentials/rest-day-06.jpg` · `essentials/departure.jpg`
- `signature/day-01-arrival.jpg` · `signature/show-night-01.jpg` · `signature/show-night-02.jpg` · `signature/show-night-03.jpg` · `signature/day-05-pyramids.jpg` · `signature/free-day-06.jpg` · `signature/departure.jpg`

---

## 5. How to enable / disable Social Escape in production

- **Variable:** `NEXT_PUBLIC_FEATURE_SOCIAL_ESCAPE`
- **Default (unset):** **ON** — the flag is now read with `envFlagDefaultOn()`
  (`process.env[name] !== "false"`), so Social Escape is **on by default in
  code** and publishes after this deploy.
- **Kill switch:** set it to the exact string `false` to turn the feature **OFF**.
- **Where:** Vercel → Project → Settings → Environment Variables → **Production**
- **Redeploy:** required — the flag is read at **build time**.

When the kill switch is `false` the Social Escape pages return **noindex** and
render a neutral notice instead of the departure content.

The first departure — **The Social Escape — Solo & Couples Experience** for
ANYMA — ÆDEN MILLENNIUM — is built from owner-supplied content only and passes
the required-fields gate. **Stay windows, hosts and group size are not
required** for it to publish.

---

## 6. Unverified claims removed / not made

- Prices are shown **only** where the owner verified them (Essentials from
  USD 650, Signature from USD 850 on Anyma, Zamna, Starlight and Shakira). Egypt
  the full experience and fully custom trips stay "On request"; the Social
  Escape stays "Price on request". **No** "2 sharing" / "single supplement"
  wording is shown on private packages while `priceBasisConfirmed` is `false`.
- No hotel names, room types, ratings or availability.
- No group sizes, host names, refund terms or policies.
- No "top rated" / ranking claims.
- No invented reviews, star ratings or review counts — testimonials come only
  from `src/data/reviews.ts` (real, verbatim, permitted).
- Removed an invented **"Free cancellation up to 30 days"** bullet from the
  experience booking panel.
- Social Escape: "our team on the ground" (no individual host), 18+, solo/couple
  only, no room-sharing with strangers.

---

## 7. Dates you must verify against the organiser (NOT changed in code)

Two event dates disagree with the organiser's own posters. Per instruction, **no
date was changed** — both are listed here for the owner to verify against the
organiser and confirm which is correct.

| Event | Card / site shows | Poster shows | Action |
|---|---|---|---|
| **Zamna Giza | 10th Anniversary World Tour** | `May 21–23, 2027` (3 nights) | **"21st & 22nd May 2027"** (poster) | Owner must verify against the organiser |
| **Shakira Live Performance** | `April 2, 2027` | **"April 07"** (poster) | Owner must verify against the organiser |

The **Shakira** event carries `needsVerification: true` in the data. The Shakira
travel page shows the card date (2 April 2027) and nothing else; flip the flag to
`false` once the organiser's date is confirmed.

---

## 8. Itinerary verification flag (`verified`)

Each tier itinerary carries an `itineraryVerified` flag (default **`false`**). The
banner "Illustrative itinerary. Final plan confirmed in writing." is shown **only
while the flag is `false`**.

- Flip `itineraryVerified` to `true` **per tier** once the owner has confirmed that
  tier's day-by-day is final.
- Data locations: `src/data/packageTemplates.ts` and the festival itineraries
  loaded via `src/lib/packageStore.ts` (`contentDayToItineraryDay()`).
- Currently **all tiers are `false`** — banner shown, as intended.

### 8.1 One line per itinerary (set `verified` when the day plan is confirmed)

The banner stays **"Illustrative itinerary. Final plan confirmed in writing."**
until the owner confirms the plan. Per itinerary, set
`"verified": true` for that package id in `src/data/itineraryOverrides.json`
(field: `verified`, on the `packages["<event-slug>-<tier>"]` record). The flag is
applied to the package's `itineraryVerified` by `applyOverride()` in
`src/lib/packageStore.ts`.

| Itinerary (package id) | Day-plan file |
|---|---|
| Anyma · Essentials (`anyma-pyramids-essentials`) | `content/festival-packages/anyma-pyramids/essentials.itinerary.json` |
| Anyma · Signature (`anyma-pyramids-signature`) | `content/festival-packages/anyma-pyramids/signature.itinerary.json` |
| Zamna Giza · Essentials (`zamna-giza-10th-anniversary-essentials`) | `content/festival-packages/zamna-giza-2027/essentials.itinerary.json` |
| Zamna Giza · Signature (`zamna-giza-10th-anniversary-signature`) | `content/festival-packages/zamna-giza-2027/signature.itinerary.json` |
| Starlight · Essentials (`starlight-festival-2027-essentials`) | `content/festival-packages/starlight-festival-2027/essentials.itinerary.json` |
| Starlight · Signature (`starlight-festival-2027-signature`) | `content/festival-packages/starlight-festival-2027/signature.itinerary.json` |
| Shakira · Essentials (`shakira-live-performance-essentials`) | generated — `buildItinerary()` in `src/data/packageTemplates.ts` |
| Shakira · Signature (`shakira-live-performance-signature`) | generated — `buildItinerary()` in `src/data/packageTemplates.ts` |

Each itinerary has its own `verified` entry; confirming one tier does not verify
the others.

---

## 9. Performance (PageSpeed Insights)

Run PageSpeed Insights on the two highest-traffic templates and record **LCP, CLS
and INP** before scaling traffic:

- `/events`
- `/anyma-egypt-2027`

Results to be pasted here once the owner runs the audit on the live URLs.

---

## 10. PASS 3 — owner inputs still required

| # | What | Why | Where | Format | Who |
|---|---|---|---|---|---|
| 1 | **Price basis confirmation** for the private packages | Amounts are verified (650 / 850) but the basis is not; `priceBasisConfirmed:false` means no "2 sharing" / "single supplement" wording is shown. | `src/data/festivalPackages.ts` (`PACKAGE_OVERRIDES`) | Confirm "per person, 2 sharing" + single-supplement amount in USD | Owner |
| 2 | **Social Escape price** (+ basis) | Every departure shows "Price on request" until a price is supplied. | `fromPrice` in `src/data/socialEscape.ts` | Amount in USD + basis | Owner |
| 3 | **Real festival reviews** | Testimonials show only real, permitted reviews. Supply each in the format below and it is appended to `src/data/reviews.ts`. | `src/data/reviews.ts` | see the format below | Owner |
| 4 | **Shakira date** | Card says 2 April 2027; poster may read 07 April. `needsVerification:true` is set. | `src/data/events.ts` | Confirmed date | Owner |
| 5 | **Hotel names & photos**, **real photography**, **itinerary verification** | See §1 (items 4–5), §4 and §8. | — | — | Owner |

### Festival review format

Supply each festival review with **all** of the following; a missing field means
the review is **not** published (nothing is invented or reformatted):

1. **First name** (first name only — the name the reviewer consented to show).
2. **Country** (optional; plain text, no flag emoji).
3. **Event** (the event name the review is about, and the event slug if known).
4. **Month** of travel (e.g. `2027-03`) — optional; omitted if not supplied.
5. **Verbatim quote** — the review **exactly as written**. We never rewrite,
   trim to change meaning or embellish.
6. **Source** and **source link or screenshot** — `Trustpilot` | `WhatsApp` |
   `Email` | `Instagram`; include the URL when one exists.
7. **Written permission** to publish (a `true`/`false` the owner confirms).
8. **Photo** (optional) — only with its own written permission; otherwise a
   neutral monogram is shown.

Each entry becomes an object in `src/data/reviews.ts` with `permission` and
`verified` set; a review renders only when `permission && verified && quote`. A
review of a private tour is labelled "Private tour", never presented as festival
travel.

---

## 11. PASS 4 — reviews supplied but **NOT** published (`REVIEWS_CONFIRMED_REAL: NO`)

Three reviews were supplied to the build, but their source, event, month and
permission were **not** confirmed, so **none were added and none were
paraphrased**. They are recorded here as **pending** and will only be published
once every field in the §10 format is supplied and permission is confirmed.

| # | Name | Country | Quote supplied (verbatim) | Missing before it can publish |
|---|---|---|---|---|
| 1 | Emily Carter | US | (as supplied — not reproduced in code) | Source + link, event (+ slug), month of travel, written permission (`true`). |
| 2 | Sophie Williams | UK | (as supplied — not reproduced in code) | Source + link, event (+ slug), month of travel, written permission (`true`). |
| 3 | Lucas Almeida | Brazil | (as supplied — not reproduced in code) | Source + link, event (+ slug), month of travel, written permission (`true`). |

> The verbatim quotes are intentionally **not** copied into this document or the
> code; only the reviewer's first name and country (as supplied) are recorded so
> the owner can identify which review each row refers to. Nothing was rewritten,
> trimmed to change meaning, or embellished.

