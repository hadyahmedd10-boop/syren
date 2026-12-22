# Phase 0 — Inspection & Plan (DRAFT — awaiting owner approval)

**Repository:** Syren Travel (`c:\Users\Enjy\syren`)
**Status:** PHASE 0 ONLY. No feature code has been written.
**Method:** Repository inspection + live inspection of the production build running locally
(`npm run build` → `next start` on `http://localhost:3000`), plus the project's own
`audit:seo` script. All findings below are evidence-based; where evidence is inconclusive it is
labelled as such. Nothing is invented.

**Working constraints carried into this plan**
- `main` branch only. No branches, no PRs. One push at the end of a phase. Confirm the live commit.
- Never invent prices, dates, hotels, policies, testimonials, ratings, credentials, availability.
  Use honest states ("Price on request", "Confirmed in writing before payment").
- Official event facts must be visibly separate from Syren's services.
- The three existing packages (**Essentials**, **Signature**, **Egypt, the full experience**)
  keep their identity and scope. The Social Escape is a **separate path, never a fourth tier**.
- Keep the stack. No new dependencies unless justified here.

---

## A. Architecture

| Area | Current state (evidence) |
|---|---|
| Framework | Next.js **16.1.0** (App Router, Turbopack), React **19.2.3**, TypeScript **5**, Tailwind **v4**, ESLint 9. `package.json`. |
| Rendering | Server Components by default; interactive pieces are `"use client"`. React Compiler plugin present (`babel-plugin-react-compiler`). |
| Layout | Single root layout `src/app/layout.tsx`: `ThemeProvider > ConsentProvider > PHProvider > Navbar > <main id="main-content" role="main" className="pt-20"> > FooterGate + ViewportBadge + FloatingWhatsAppFab + SiteEvents`. Dark theme default (`<html className="dark">`). |
| Metadata | Root `metadata` with `title.template = "%s | Syren Egypt"`, `metadataBase = https://www.syrentravel.com`. Many pages use `title: { absolute }` to bypass the template (e.g. homepage). |
| Routing | File-based App Router. Static marketing/SEO pages + dynamic `[slug]` routes for `/events`, `/experiences`, `/excursions`, `/destinations`, `/festival-travel-egypt`. Two "page families" per flagship event: event-info `/events/[slug]` and travel `/[event]-egypt-2027` / `/zamna-egypt-travel` / `/starlight-festival-egypt`. |
| Data sources | File-based. `src/data/events.ts` (**21 events**), `src/data/experiences.ts`, `excursions.ts`, `destinations.ts`; `src/data/packageTemplates.ts` (generates the 3 packages for every upcoming event), `src/data/festivalPackages.ts` (per-event overrides + `FESTIVAL_LANDING_BY_EVENT_SLUG` + `formatPackagePrice`), `src/data/packageAddOns.ts`. Bespoke itineraries live in `content/festival-packages/<slug>/` (JSON, Zod-validated via `src/lib/festivalContent.ts` + `src/lib/packageStore.ts`). Marketing strings centralised in `src/config/claims.ts`. |
| Component library | Hand-rolled components under `src/components/{ui,sections,layout,forms,analytics,motion}`. No third-party UI kit. Shared building blocks: `HeroShell`, `SectionHeader`, `PackageSections` (the single shared travel-page body), `FestivalPackageCard`, `FestivalItinerary`, `ItineraryAccordion`, `PackageComparisonTable`, `EnquirySheetInner`. |
| Styling & fonts | Tailwind v4 with `@theme inline` in `src/app/globals.css`. Tokens: `--accent-gold: #C9A84C`, gold-ink, `--royal-blue`, surfaces, borders; light/dark both defined. **Finding (see D): the brand webfonts Playfair Display + Inter are NOT loaded.** `--font-playfair` and `--font-inter` are *system fallback stacks* (`ui-serif, Georgia…` / `ui-sans-serif, system-ui…`). There is no `next/font` and no Google Fonts `<link>`. Headings currently render in Georgia, body in the system UI font. |
| Image handling | `next/image`, `formats: ['image/avif','image/webp']`, `deviceSizes`, `qualities [75,85,90]`; remote patterns for Unsplash + Cloudinary. `src/lib/images.ts` (`EVENT_IMAGES` Proxy, `HERO_IMAGES`) and `src/lib/festivalMeta.ts` (`getFestivalImage`, `getFestivalImageUrl`, `safeTicketUrl`, `OFFICIAL_EVENT_URLS`) resolve assets with fallbacks. Convention: hide image blocks when a file is missing (avoid broken paths). |
| Forms | One enquiry sheet powers every enquiry button (`EnquiryTrigger` → dynamic-import `EnquirySheetInner`). Client-side validation (`libphonenumber-js` E.164 phone, name, optional email), honeypot + idempotency key, sessionStorage draft, `visualViewport` handling for the mobile keyboard. |
| API routes | `src/app/api/...`: `notify/quote`, `notify/booking` (the enquiry sheet destination), `notify/contact`, `events` (anonymous counter), `email-subscribers`, `geo` (country only), `version` (deploy commit), `health`, `checkout`, `create-payment-intent`, `testimonials`, `admin/*`. |
| Env vars | Supabase (`SUPABASE_*`), `NEXT_PUBLIC_SITE_URL`, `ADMIN_EMAIL_ALLOWLIST`, `INDEXNOW_KEY`, Stripe, PostHog, Brevo (`BREVO_API_KEY`/`NOTIFY_EMAIL`/`EMAIL_FROM`), Upstash, `NEXT_PUBLIC_ENABLE_VERCEL_LIVE`, Git-backed admin (`GITHUB_TOKEN`/`GITHUB_REPO`/`GITHUB_BRANCH`). See `.env.example`. |
| Deployment | Vercel, region `iad1`, production `https://www.syrentravel.com`. Git-backed admin commits to `main` and triggers a deploy. `/api/version` exposes the live commit. `redirects()` currently only `/home → /` (301); `vercel-build` headers for CSS. (Note: no `vercel.json` redirects.) |

---

## B. Integrations

**WhatsApp**
- Number lives in `src/lib/whatsapp.ts` as `WHATSAPP_NUMBER = "201016015723"` and `waLink(message?)` builds `https://wa.me/<number>?text=<encoded>`.
- **Finding:** there is **no single config source**. The same number is retyped in at least: `src/config/social.ts`, `FloatingWhatsAppFab.tsx`, `BookingTrigger.tsx`, `StickyBookingPanel.tsx`, `ExitFestivalContent.tsx`, `partner/page.tsx`, and server-side `api/notify/booking/route.ts` (`process.env.WHATSAPP_NUMBER || "201016015723"`). Links across the site are built inline via `waLink(...)`. Phase 1 must create one central config and migrate these.

**Enquiry form** (`EnquirySheetInner.tsx`, options in `src/lib/enquiry.ts`)
- 3 steps. Step 1: phone/E.164 (required), name (required), email (optional). Step 2: package (required; Essentials / Signature / Egypt the full experience), show date (when >1), travellers (1–20). Step 3: (full-experience only: destinations, trip length, budget level, interests) + hotel level (3/4/5 star, helper "We confirm the available hotels and prices in your quote."), optional add-ons, festival tickets (Yes please / Not sure / I have tickets), extra nights, notes.
- Destination: **`POST /api/notify/booking`**. Spam: hidden honeypot + idempotency key. "Prefer WhatsApp?" handoff reuses the same context via `buildWhatsAppMessage()`.
- **Finding:** the form does **not** capture occupancy (solo/couple) or the **private-vs-group transfer** choice required by the brief. Success copy says "Your concierge will confirm availability and inclusions on WhatsApp." (no response-time promise — good).

**Analytics** — consent-gated, "basic" Consent Mode v2 (denied defaults set in `layout.tsx` head).
- GA4 `G-119ZX0583F` + Microsoft Clarity `vt8xkvfec3`, injected only after analytics consent (`activateAnalytics()` in `src/lib/analytics.ts`). `track()` no-ops without consent.
- Cookieless first-party counter (Supabase `site_events`) via `/api/events` + `trackSiteEvent()`; global `SiteEvents` listener already fires `whatsapp_click` for any `wa.me/` click.
- **No GTM container, no Meta Pixel, no Google Ads tag found** in code or CSP. PostHog dependency is installed (`@posthog/...`/`posthog-js`) and a `PHProvider` wraps the app, but no GA4/Pixel duplication observed. Trustpilot invite + widget loaded lazily (`layout.tsx`). Vercel Web Analytics `<Analytics />` (cookieless).
- **Finding:** the brief's Phase 8 event list (`event_view`, `path_chosen`, `social_escape_view`, `occupancy_selected`, `transfer_choice_selected`, `enquiry_start`, `enquiry_step_complete`, …) mostly does not exist yet; existing events are `festival_package_view`, `festival_package_select`, `itinerary_toggle`, `whatsapp_click`, `form_open/step_2/step_3/submit`, `generate_lead`.

**Cookie consent** — `ConsentProvider` / `src/lib/consent.ts`. Gates GA4 + Clarity only (analytics). No ad/marketing tags to gate today.

**Newsletter** — `EmailSignup` section → `/api/email-subscribers` (Supabase insert only; no welcome email / no Brevo send found).

**Reviews** — `reviews` page + `Testimonials` section. Admin moderates a Supabase `testimonials` table. **No third-party review feed** (Trustpilot is only an invite/widget). Real reviews only; none fabricated.

**Partner program** — static `/partner` page with an inline WhatsApp link.

---

## C. Page inventory with quality notes

Static/dynamic routes present (from `src/app`). Quality notes are deliberately terse.

| Route | Notes |
|---|---|
| `/` (homepage) | Hero → Best Selling Tours (3 experiences) → trust strip (`SERVICE_PILLARS`) → Day Excursions (4) → OnTheGround → Testimonials → Who We Are → Upcoming Events (3 featured + festival row) → EmailSignup → FinalCTA. JSON-LD `TravelAgency` contains a **placeholder telephone `+201000000000`** and "Zamalek, Cairo" — flag/handover. |
| `/events` | **Static** hero (not rule-based). Pyramids-concerts section. `EventsFilter`: search + category pills (All, Events by the Pyramids, Popular Events, Music Festivals, Art Exhibitions, Cultural & Heritage) + date pills (Upcoming/This Month/Next 3 Months/All) — **local state, NOT URL-persisted**; horizontal scroll on mobile. Collapsible **Past Events archive** (labelled "Past Event"). Metadata description says "in **2026**"; no `twitter` block → falls back to root title (mismatch). |
| `/events/[slug]` | Event-info page: hero, About + sticky sidebar, Lineup, `FestivalPackagesSection`, travel FAQs, GettingThere (upcoming only), After Parties, House Rules, Curated Package, Explore More, back link. Event JSON-LD now spans full date range. |
| `/festival-travel-egypt` | Festival hub; auto-lists upcoming non-bespoke events. Title "Egypt Festival Packages 2027 | Pyramids Events". |
| `/festival-travel-egypt/[slug]` | Auto-generated travel page for events without a bespoke landing. |
| `/anyma-egypt-2027`, `/zamna-egypt-travel`, `/starlight-festival-egypt`, `/sandbox-festival-egypt`, `/exit-festival-egypt` | Bespoke travel pages built from `PackageSections` (3 tier cards → itinerary tabs → comparison → add-ons → customise → getting there → booking steps → FAQ → related → sources). |
| `/experiences`, `/experiences/[slug]` | Catalogue + detail. |
| `/excursions`, `/excursions/[slug]` | Day excursions. |
| `/destinations`, `/destinations/[slug]` | Destination guides. |
| `/transfers` | Private transfer service page. |
| `/reviews` | Reviews listing. |
| `/faq` | FAQ. One answer references Zamna/Sandbox packages. |
| `/contact`, `/quote`, `/saved`, `/success`, `/cancel`, `/landing` | Conversion & utility pages. |
| `/partner` | Partner program (inline WhatsApp). |
| `/terms`, `/privacy` | Legal. |
| `/about`, `/guides`, `/luxury-egypt-tours`, `/nile-cruises`, `/cairo-private-tours`, `/egypt-holiday-packages` | Supporting marketing pages. |
| Market pages `/egypt-travel-{europe,gulf,latin-america}` | International-market landing pages. |
| SEO guides `/best-time-to-visit-egypt`, `/egypt-travel-tips`, `/is-egypt-safe`, `/hurghada-to-cairo-day-trip`, `/things-to-do-cairo`, `/egypt-music-festivals-2026`, `/egypt-festival-travel-guide`, `/music-festivals-pyramids-giza`, `/where-to-stay-cairo-giza-festivals`, `/planning-egypt-festival-trip-from-abroad`, `/pyramids-events` | Guide content. |
| `/admin`, `/login` | Git-backed admin (leads, packages, testimonials). |
| Footer / mobile | `FooterGate` renders the footer outside the homepage's scroll manager; `ViewportBadge` + `FloatingWhatsAppFab` are global on mobile. |

---

## D. Findings classified

**Preserve (working well — do not regress)**
- The three-tier package model + `formatPackagePrice` honest "Price on request" state.
- `PackageSections` shared body, comparison table, inclusions/exclusions language, five-step booking explanation, "confirmed in writing before any payment" statements, FAQ answers.
- Consent-gated analytics + Privacy-safe country-only geo + anonymous `site_events` counter.
- Git-backed admin + Zod validation of `content/festival-packages/*` (`festival:check`).
- Tooling: `audit:seo`, `audit:contrast`, `festival:new`, `festival:check`.
- Event date/JSON-LD correctness (endDate spans ranges).

**Improve**
- `/events` hero should be rule-based (next upcoming major event), not a static image.
- Filters should persist in the URL + use a mobile bottom sheet; add category/month/destination/travel-option.
- Package cards: all tiers of one event share a single image (see E) — differentiate visuals or clearly accept the shared image.
- Load the real brand webfonts (Playfair Display + Inter) via `next/font`.
- Add event-info ↔ travel-page canonical/cross-linking discipline so intents don't compete.
- Homepage JSON-LD placeholder telephone/address → replace with real or remove.
- TBT on homepage (~437 ms lab) — identify the heavy client work.

**Missing**
- `The Social Escape` (all surfaces) and the `features.socialEscape` flag.
- A single WhatsApp config source; `buildWhatsAppUrl(context)`.
- Occupancy + transfer-choice capture in the enquiry form and the WhatsApp message.
- Payment-schedule / cancellation / on-ground-team statements as structured data.
- Structured analytics events from the brief (Phase 8 list).
- `docs/*` deliverables (DATA-GUIDE, ANALYTICS, TESTING, STATUS, CHANGELOG, HANDOVER).

**Technical issues**
- WhatsApp number duplicated across ≥6 files + server route.
- Brand webfonts not actually loaded (see A).
- `/events` metadata: "in 2026", no `twitter` block (title mismatch), stale year.
- Event JSON basis: `EVENT_IMAGES` has no `zamna-giza-10th-anniversary` key (resolves via `zamna-giza`).
- Redirects limited to `/home → /`; any URL changes in later phases will need 301s.
- `/api/version` / deploy confirmed; keep this as the deploy-verification mechanism.

**Missing content (owner-supplied, non-code)**
- Which package the USD 650 from-price applies to + the single-supplement amount.
- Confirmed hotel names/room categories; Social Escape departure dates; team assets; policies; analytics/ad IDs beyond GA4/Clarity. (Tracked in `docs/HANDOVER.md` later.)

---

## E. External observations — verified / refuted

Evidence: fetched live HTML for 8 key URLs + source inspection + the project's `audit:seo`.

| # | Observation | Verdict | Evidence |
|---|---|---|---|
| 1 | All packages show "Price on request" | **CONFIRMED** | Every travel/events page rendered multiple "Price on request" instances (6–28). `formatPackagePrice` returns it when `priceFrom === null`; no event has a price. |
| 2 | No hotel names | **CONFIRMED** | No hotel names found in components or `whereToStay` copy; only category + "confirmed in writing" style guidance. |
| 3 | Three package cards reuse one image | **CONFIRMED** | `FestivalPackageCard` uses `getFestivalImage(pkg.eventSlug)` — identical image for Essentials/Signature/Full of the same event. |
| 4 | Itinerary days show "Photo coming soon" | **REFUTED** | The string appears on **no** page. `ItineraryAccordion` renders the gallery only when images exist and hides broken images; empty days show no photo placeholder text. |
| 5 | Events page may still feature a past Zamna event (20–22 Nov 2026) | **PARTLY — one part confirmed, one refuted** | `zamna-south-sinai` (2026-11-20, "November 20–22, 2026", `isFeatured: true`) **exists and is past** relative to today. **However** it is **not "featured"**: the featured slot uses `getFeaturedUpcomingEvents()[0]` (upcoming only → the soonest is `anyma-pyramids`, 2027-03-19), and `zamna-south-sinai` appears only inside the **collapsed Past Events archive**, labelled "Past Event". So: past Zamna still exists in data/archive → confirmed; still "featured" → refuted. |
| 6 | Events metadata mentions only 2026 | **CONFIRMED** | `/events` description: "…international events in **2026**…". |
| 7 | Legacy `keywords` meta tag | **CONFIRMED** (not on `/events`) | Present on **13** pages (`destinations`, `experiences`, `best-time-to-visit-egypt`, `cairo-private-tours`, `egypt-travel-{europe,gulf,latin-america}`, `egypt-holiday-packages`, `nile-cruises`, `exit-festival-egypt`, `is-egypt-safe`, `hurghada-to-cairo-day-trip`, `egypt-travel-tips`). `/events` and the travel pages have none. |
| 8 | Twitter title mismatch on `/events` | **CONFIRMED** | `og:title` = "International Events in Egypt" but `twitter:title` = "Syren | Egypt Travel Agency" (root fallback). Same fallback affects `/events/[slug]` pages. |
| 9 | Overlapping Starlight and Zamna URLs | **CONFIRMED (intent, not redirects)** | Two URLs per event exist: event-info (`/events/zamna-giza-10th-anniversary`, `/events/starlight-festival-2027`) and travel (`/zamna-egypt-travel`, `/starlight-festival-egypt`). Both self-canonical correctly and cross-link; this is potential keyword cannibalisation to manage, **not** a redirect fault. |
| 10 | Inline WhatsApp links | **CONFIRMED** | Links built inline via `waLink()`; number duplicated across ≥6 files + server route. |
| 11 | Canonical & cross-linking between `/events/[slug]` and `/[event]-egypt-2027` | **CONFIRMED both directions** | Each page sets its own correct canonical; `/events/[slug]` links via `getLandingPathForEventSlug`; travel pages link back with "related" lists. |

---

## F. Mobile performance, accessibility & SEO snapshot

**Method & caveat:** Lighthouse CLI is not installed in the repo. I measured with **Playwright (Chromium) iPhone-13 emulation + throttling** (latency 150 ms, ~1.6 Mbps down, 4× CPU), production build, 3.5 s settle. **These are lab proxies, not a Lighthouse score**; TBT is a proxy for INP (true INP needs real interaction). A Lighthouse run should be repeated by the owner for the official figures.

| Route | LCP | CLS | TBT (lab) | Long tasks | Image bytes | Total transfer | Requests |
|---|---|---|---|---|---|---|---|
| `/` | **1296 ms** | 0.0224 | **437 ms** | 4 | 508 KB / 4 | 931 KB | 40 |
| `/events` | **2748 ms** | 0.0223 | 178 ms | 3 | 171 KB / 2 | 582 KB | 34 |
| `/anyma-egypt-2027` | **1128 ms** | 0.0223 | 190 ms | 3 | 39 KB / 1 | 516 KB | 50 |

Reading:
- **LCP** good on `/` and `/anyma-egypt-2027`; **`/events` 2748 ms > 2.5 s target** — the hero image (`/images/hero/events.jpg`) is not priority/preloaded.
- **CLS** ~0.022 across all three — comfortably under 0.1.
- **TBT** on the homepage (437 ms) is the notable risk for INP; investigate the hero/motion client bundle.
- Total transfer ≤ ~931 KB; image weight dominated by the homepage hero.

**Accessibility / SEO (evidence):**
- `npm run audit:seo` → **95 URLs, all green** (title/brand + ≤60 chars, description 140–155, canonical, single H1, JSON-LD parses, no unencoded `wa.me` spaces).
- Static SEO issues found: legacy `keywords` on 13 pages; `/events` stale "2026" + missing `twitter`; homepage JSON-LD placeholder phone/address; brand webfonts not loaded.
- Full WCAG audit not re-run this phase (`audit:contrast` exists but is slow). Existing enquiry sheet already uses 44 px-ish targets, focus trap, Escape-to-close, labels + `aria-describedby`, `role="alert"` errors, `visualViewport`.

---

## G. Proposed data model, routes, components, file structure, migration, risks, phased plan

### G1. Data model (typed + Zod-validated, in `src/data/**`; event-specific data never in components)

- **Event** (extend existing): `slug, name, category[], startDate, endDate, city, venue, heroImage, summary, officialTicketUrl, officialNotes, bookingStatus ("open"|"limited"|"waitlist"|"ask"|"sold_out"), featured, pinned, seo{title,description}, travelOptions[]`.
- **TravelOption**: `productLine ("private"|"social"|"custom"), packageId? , departureId?, status, fromPrice{amount,currency,basis:"per person, 2 sharing",appliesTo,verified}, priceNote`.
- **Package** (Essentials / Signature / Egypt the full experience): `inclusions[], exclusions[], optionalAddOns[], nights, stayWindows[], itineraryId, hotelIds[]`. *(Existing model; add explicit exclusions/optionalAddOns references — most already exist.)*
- **SocialEscapeDeparture** (new): `eventSlug, dates, releaseLabel, transferOptions (group: arrive by 12:00 | private: extra charge), occupancyOptions ["solo","couple"], singleSupplementNote, ticketPolicy, ageMin 18, paymentSchedule?, cancellationStatement ("Confirmed in writing before payment"), onGroundTeamStatement, itineraryId`. A **required-fields check** decides publishability.
- **Hotel**: `name?, categoryStars (3–5), area, photos[], roomCategories[], mealPlan, occupancyTypes[], facilities[], distanceToVenue, cancellationPolicy?, confirmed`. Unconfirmed → show category + "Named hotel confirmed in writing before payment".
- **Itinerary / ItineraryDay**: `dayNumber, date?, title, summary, photo, items[]{type: "included"|"optional"|"free_time"|"show_night", groupOrPrivate, timing (only if confirmed), transport?, duration?, meals?, guide?, notes}, verified`.
- **Review**: `firstName, country?, date, source, text, eventSlug?, productLine?, photo?, verified` (real only).
- **Team member / siteConfig**: `siteConfig` holds brand, contact, WhatsApp (single source), legal, social, analytics IDs (env).
- **Feature flag**: `features.socialEscape` (**OFF in production**). Off → no nav, routes return a neutral "coming soon" (no claims), path choosers show Private + Custom only.

### G2. New/enhanced routes
- `/events` (rebuild in place; keep URL).
- `/events/[slug]` (event-info) and the travel family (keep URLs).
- **New (flagged):** `/social-escape` (hub) and `/social-escape/[eventSlug]`.
- No URL changes planned; any future change ships with a 301.

### G3. New components (`src/components/festival/…`)
`EventCard, EventCatalogue, EventFilters, PathChooser, PackageCard, PackageComparisonTable, SocialEscapeCard, OccupancySelector, TransferChoice, HotelCard, ItineraryTimeline, InclusionList, PriceBlock, ReviewStrip, FaqAccordion, WhatsAppCta, EnquiryForm, StickyActionBar, TrustBar`.
Enhance existing: `FestivalItinerary` → timeline; `EnquirySheetInner` → 3-step (event/travellers/occupancy/transfer → dates/package/hotel/experiences → contact/budget/consent) with server-side validation + "Prefer WhatsApp?" carrying the same context.

### G4. File structure (additions)
```
docs/                      PLAN.md, CHANGELOG.md, DATA-GUIDE.md, ANALYTICS.md, TESTING.md, STATUS.md, HANDOVER.md
src/config/whatsapp.ts     single source: number + buildWhatsAppUrl(context)
src/config/features.ts     features.socialEscape
src/data/socialEscape.ts   departures (flagged)
src/data/hotels.ts         hotels
src/data/team.ts           team
src/data/site.ts           siteConfig
src/schemas/*.ts           Zod schemas
src/components/festival/*  new components
src/app/social-escape/...  hub + [eventSlug]
public/images/social-escape/ + README
```

### G5. Migration steps (per phase, small & reviewable)
1. **Phase 1** — introduce `config/whatsapp.ts` + `buildWhatsAppUrl`, migrate all inline links (no intent change); add schemas + `siteConfig`/`hotels`/`team`; add flag. Run `festival:check` + `audit:seo`.
2. **Phase 2** — rebuild `/events` (rule-based hero, URL-persisted filters, badges, PathChooser, proofs, archived past events). Remove legacy `keywords`, fix `twitter`.
3. **Phase 3** — travel templates from data; PathChooser; mobile sticky bar; canonical/cross-link discipline.
4. **Phase 4** — Social Escape routes behind the flag.
5. **Phases 5–10** — components, itineraries, SEO/schema, analytics, perf/a11y, testing.
Each phase: run `festival:check`, `npm run build`, `audit:seo`; commit on `main`; confirm live commit; update `docs/CHANGELOG.md` + `docs/STATUS.md`.

### G6. Risks & mitigations
- **Edit tool intermittently no-ops on `src/app/zamna-egypt-travel/page.tsx`** → apply edits via a `node fs` script with an assertion on replacement count; verify with `fs.readFileSync`.
- **PowerShell mangles complex inline `node -e`** and does not support bash heredocs → use `.mjs` files and multiple `git commit -m` flags.
- **Read tool can serve stale content** → verify critical edits at the filesystem level.
- **Large refactor of `/events` and forms** risks regressions → keep URLs, run `audit:seo` + Playwright smoke before push.
- **Social Escape must never leak as a 4th tier** → single `PathChooser`, separate mini-comparison, required-fields publishability gate, flag OFF by default.
- **No invented data** → keep "Price on request"; hide unverified blocks.
- **Cannibalisation** between `/events/[slug]` and travel pages → distinct intent + cross-links + canonical discipline.

### G7. Phased plan (owner's Phase 1–10) — as written in the brief; sequence above.

---

## H. Essential blocking questions (only these)

1. **Which package does the USD 650 from-price apply to, and what is the single-supplement amount?** Needed before any `fromPrice` can be marked `verified: true` (otherwise it stays hidden / "Price on request"). Also: is the 650 the **Social Escape** from-price or a private package's?
2. **WhatsApp number confirmation:** is `201016015723` the single canonical business number to centralise (all inline copies migrated to it)?
3. **Social Escape departure dates** for the launch event (and which event) — required to publish a departure page; without them the departure is "coming soon".
4. **Feature flag default in production:** confirm `features.socialEscape = OFF` at launch (I will default OFF).

Everything else the plan can proceed on using honest states. Awaiting approval before writing any feature code.

---

### Evidence index (this phase)
- Live HTML fetched for `/`, `/events`, `/events/zamna-giza-10th-anniversary`, `/events/anyma-pyramids`, `/anyma-egypt-2027`, `/zamna-egypt-travel`, `/starlight-festival-egypt`, `/festival-travel-egypt`.
- Source read: `layout.tsx`, `next.config.ts`, `vercel.json`, `sitemap.ts`, `page.tsx`, `events/page.tsx`, `eventUtils.ts`, `EventsFilter.tsx`, `FestivalPackageCard.tsx`, `PackageSections.tsx`, `FestivalItinerary.tsx`, `ItineraryAccordion.tsx`, `EnquirySheetInner.tsx`, `enquiry.ts`, `package.json`, `globals.css`, `data/events.ts`, `data/packageTemplates.ts`.
- Scripts run: `npm run audit:seo` (95 green) + Playwright mobile probe (numbers in F). Temporary probe files were deleted.

_Temporary inspection scripts (`_obs.mjs`, `_perf.mjs`) were created and removed; no product code was modified in Phase 0._
