# Changelog

Notable changes, grouped by delivery phase. Newest first.

---

## PASS 5 — section clean-up, Experiences carousel, group-page form, SEO guide, Pyramids events

### Added
- `src/components/sections/festival/ExperiencesCarousel.tsx` — horizontal
  card rail (arrows on desktop, swipe/snap on mobile, keyboard accessible,
  hover/tap reveal) fed by `src/data/carouselTours.ts` from the real excursion
  catalogue. "Make it more than a show." + the discount sub-line; gold "Special
  package rate" badge. GA4 `carousel_view`, `tour_card_open`, `tour_added`.
- `src/components/sections/group-travel/GroupEnquiryForm.tsx` — 3-step,
  mobile-first group enquiry form on the shared `/api/notify/booking` route
  (`source_tag: "group_enquiry"`), with a "Continue on WhatsApp" handoff.
- Rebuilt `/solo-travel-egypt-festivals` (hero, upcoming events, why-solo,
  how-it-works, carousel, FAQ, closing form; FAQPage/Breadcrumb/ItemList JSON-LD).
- Itinerary `verified` override support: `StoredPackage.verified` →
  `itineraryVerified` in `src/lib/packageStore.ts`.

### Changed
- Package pages: removed the "Event details", "Getting there and your transfers"
  (with the transfer calculator) and "Planning from the US or UK?" sections from
  all five pages and the shared template.
- Group Travel Experience pages trimmed to the 8 required sections; every
  "Enquire on WhatsApp" CTA replaced by "Plan my trip"; the two-field Customise
  block retired (`CustomiseBlock.tsx` deleted) in favour of the enquiry form.
- `/pyramids-events`: shortened hero copy + 3-icon strip; poster image cards
  ("Essentials from USD 650 · Signature from USD 850"), date-ordered; carousel,
  how-it-works strip and closing enquiry form added; stale price copy replaced.
- Package pages de-duplicated; "What's included" pop-up regrouped; testimonials
  relabelled "Traveller feedback"; stale hotel/price lines replaced.

### Fixed
- Dead anchors, broken links and JSON-LD pointing at removed sections removed.
- Carousel "Special package rate" badge given dark ink so it passes contrast in
  both themes.

---

## PASS 4 fix — owner-supplied festival photos + short package intros

### Added
- Owner-supplied event photos registered in `src/lib/images.ts`
  (`EVENT_IMAGES`): `anyma-egypt-2027`, `starlight-festival-2027`; and
  `HERO_IMAGES.festivalTravel`.

### Changed
- `/anyma-egypt-2027` hero, OG and Twitter image now use the dedicated Anyma
  photo (was `anyma-pyramids`).
- `/starlight-festival-egypt` event + `festivalMeta` override point at the new
  Starlight 2027 photo.
- `/festival-travel-egypt` hub hero, OG and Twitter image use the new Festival
  Travel photo (was `home`).
- Packages-section `summary` shortened to a single exciting line on the Anyma,
  Zamna, Starlight, Shakira and generated `festival-travel-egypt/[slug]` pages.

### Fixed
- Dead `public/images/events/exit-festival.png` reference replaced with the
  `Exit-at-the-Pyramids` asset (registry + `/exit-festival-egypt` OG image).

---

## PASS 4 — "Group Travel Experience" rename, package cards & inclusions dialog

### Added
- `src/app/group-travel-experience/page.tsx` and
  `src/app/group-travel-experience/[eventSlug]/page.tsx` — the renamed hub and
  departure pages.
- `src/components/sections/festival/PackageInclusionsDialog.tsx` — the native
  `<dialog>` opened by the package card's **"What's included"** button (grouped
  checklist, "Not in this package", concert-ticket line, footnote, primary +
  WhatsApp actions). GA4 `inclusions_opened`.
- `src/data/groupTravel.ts`, `src/schemas/groupTravel.ts`,
  `src/components/sections/group-travel/*` — renamed from the Social Escape set.
- Semantic tokens `--btn-text-fg`, `--btn-text-fg-hover`, `--dialog-header-bg`,
  `--dialog-header-fg`, `--dialog-hairline` and the `.syren-text-btn` class in
  `src/app/globals.css`.

### Changed
- Renamed "The Social Escape" → **"Group Travel Experience"** everywhere
  user-facing (nav, footer, metadata, analytics); routes moved to
  `/group-travel-experience`; GA4 `product_line` `"social"` → `"group"`. The env
  flag `NEXT_PUBLIC_FEATURE_SOCIAL_ESCAPE` is unchanged.
- Package cards slimmed (§6): inclusion bullet list replaced by the **"What's
  included"** dialog; short intro (≤20 words) and taglines (≤14 words).
- `scripts/check-button-contrast.mjs` extended with the new trigger + dialog
  token pairs.

### Removed
- "Compare the packages" section website-wide, the `PackageComparisonTable`
  component and its `comparison_tab_changed` analytics (§4). Underlying
  inclusion data is retained to feed the inclusions dialog.
- "Ended editions" sections on package pages (§5); the `/events` archive is
  untouched.
- The Full Experience long paragraph (§3).

### Verification
- `npm run build` — 136 pages, TypeScript clean, button-contrast gate green in
  light **and** dark.
- Deployed to production (`main`); `/api/version` reports commit `15c5e9a`.
  Live HTML fetched for `/anyma-egypt-2027`, `/zamna-egypt-travel`,
  `/starlight-festival-egypt`, `/shakira-egypt-2027`, `/group-travel-experience`,
  `/group-travel-experience/anyma-pyramids` and `/events`: no "Social Escape",
  no "Compare the packages", no "edition" headings on package pages, no stray
  symbols, and `/social-escape[/:slug]` → **301** `/group-travel-experience[/:slug]`.
  The inclusions `<dialog>` opened, closed on Esc and returned focus to its
  trigger. Light/dark screenshots (390/1440) in `docs/audit/pass4/`.

---

## Phase 1 — Data model & foundations

Date: 2026-12-22

### Added
- `src/config/whatsapp.ts` — single source of truth for WhatsApp. Exports
  `WHATSAPP_NUMBER`, `WHATSAPP_DISPLAY`, `WHATSAPP_MESSAGE`, `waLink(message?)`,
  `WHATSAPP_LINK` and `buildWhatsAppUrl(context)` (event, dates, product line,
  occupancy, transfer choice, package, hotel, free-text customisation).
- `src/config/features.ts` — feature flags. `features.socialEscape` is **OFF by
  default**; enable with `NEXT_PUBLIC_FEATURE_SOCIAL_ESCAPE=true`.
- `src/schemas/common.ts` — shared Zod primitives, the price model
  (`fromPrice`, `PRICE_BASIS = "per person, 2 sharing"`), `bookingStatus`,
  `travelOption` and `formatFromPrice()`.
- `src/schemas/hotel.ts` — `hotel` model, `hotelDisplayName()`,
  `HOTEL_CONFIRMATION_NOTE`.
- `src/schemas/itinerary.ts` — `itinerary` / `itineraryDay` / `itineraryItem`,
  `ITINERARY_ILLUSTRATIVE_BANNER`.
- `src/schemas/review.ts` — real-reviews-only `review` model.
- `src/schemas/team.ts` — `teamMember` model, `ON_GROUND_TEAM_STATEMENT`.
- `src/schemas/socialEscape.ts` — `socialEscapeDeparture` model,
  `CANCELLATION_STATEMENT`, and `checkSocialEscapeDeparture()` publishability gate.
- `src/schemas/index.ts` — barrel export.
- `src/data/site.ts` — `siteConfig` (brand, contact, legal, social, analytics IDs).
- `src/data/hotels.ts` — empty, owner-supplied hotels + `getHotels()`.
- `src/data/team.ts` — empty, owner-supplied team + `getTeam()`.
- `src/data/socialEscape.ts` — empty departures + `getPublishableDepartures()`,
  `getDeparturesForEvent()`.
- `docs/PLAN.md` — approved Phase 0 plan.
- `docs/CHANGELOG.md`, `docs/STATUS.md` — this file and the status board.

### Changed
- Migrated every inline WhatsApp link to the single config, with **no change of
  intent**:
  `src/app/partner/page.tsx`, `src/app/transfers/page.tsx`,
  `src/app/exit-festival-egypt/ExitFestivalContent.tsx`,
  `src/app/api/notify/booking/route.ts`,
  `src/components/forms/EnquirySheetInner.tsx`,
  `src/components/forms/WhatsAppPreferences.tsx`,
  `src/components/sections/ExperienceCard.tsx`,
  `src/components/sections/experiences/StickyBookingPanel.tsx`,
  `src/components/sections/festival/FestivalEnquiryCta.tsx`,
  `src/components/sections/festival/FestivalPackageCard.tsx`,
  `src/components/sections/festival/PackageCta.tsx`,
  `src/components/sections/transfers/TransferQuickRequest.tsx`,
  `src/components/ui/BookingTrigger.tsx`,
  `src/components/ui/FloatingWhatsAppFab.tsx`,
  `src/components/ui/VehicleSelector.tsx`.
- `src/config/social.ts` — derives the WhatsApp link from the single source
  instead of repeating the number.
- `src/lib/analytics.ts` — reads the GA4 and Clarity IDs from `siteConfig`
  (env-overridable) instead of local literals.
- `src/data/events.ts` — extended the existing `Event` interface with optional,
  backward-compatible fields: `venue`, `officialNotes`, `bookingStatus`,
  `pinned`, `travelOptions`. Nothing existing was renamed or removed.

### Removed
- `src/lib/whatsapp.ts` — superseded by `src/config/whatsapp.ts`.

### Verification
- `npm run festival:check` — 3 events checked, 0 errors (32 pre-existing
  missing-image warnings).
- `npm run build` — 130 pages, TypeScript clean.
- `npm run audit:seo` — 95 URLs, all checks green.
