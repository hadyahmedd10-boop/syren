# Changelog

Notable changes, grouped by delivery phase. Newest first.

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
