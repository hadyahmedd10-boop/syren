# Status

Legend: **COMPLETE** · **PARTIAL** · **PLANNED** · **PLACEHOLDER**

A feature marked PLANNED or PLACEHOLDER is **never** presented as working on the
live site.

---

## Phase 1 — Data model & foundations — COMPLETE

| Item | Status | Notes |
|---|---|---|
| Single WhatsApp config | COMPLETE | `src/config/whatsapp.ts`; number exists in exactly one place. |
| `waLink()` + `buildWhatsAppUrl(context)` | COMPLETE | Context-aware, encoded links. New components (Phase 3–5) will consume `buildWhatsAppUrl`. |
| Inline WhatsApp link migration | COMPLETE | All 15 files migrated with no intent change; `src/lib/whatsapp.ts` removed. |
| `features.socialEscape` flag | COMPLETE | Default OFF; `NEXT_PUBLIC_FEATURE_SOCIAL_ESCAPE=true` to enable. |
| `siteConfig` | COMPLETE | Brand, contact, legal, social, analytics IDs. Owner-only fields are `null` (hidden until supplied). |
| Analytics IDs single source | COMPLETE | GA4 + Clarity IDs read from `siteConfig` (env-overridable). |
| Data models + Zod schemas | COMPLETE | `travelOption`, `hotel`, `itinerary`/`itineraryDay`/`itineraryItem`, `review`, `teamMember`, `socialEscapeDeparture`. |
| `Event` model extension | COMPLETE | Optional `venue`, `officialNotes`, `bookingStatus`, `pinned`, `travelOptions` added (backward-compatible). |
| Social Escape publishability gate | COMPLETE | `checkSocialEscapeDeparture()` — required fields + schema + `published`. |
| `hotels` data | PLACEHOLDER | Empty until the owner supplies real, confirmed hotels. |
| `team` data | PLACEHOLDER | Empty until the owner supplies real team assets. |
| `socialEscape` departures | PLACEHOLDER | Empty until the owner supplies dates, ticket policy and on-ground statement. |

## Not yet started

| Item | Status | Phase |
|---|---|---|
| `/events` rebuild (rule-based hero, URL filters, PathChooser) | PLANNED | 2 |
| Event templates from data | PLANNED | 3 |
| `/social-escape` routes (flagged) | PLANNED | 4 |
| New components (`EventCard`, `PathChooser`, `ItineraryTimeline`, …) | PLANNED | 5 |
| Itinerary timeline + illustrative banner | PLANNED | 6 |
| SEO: per-page metadata, structured data, redirects | PLANNED | 7 |
| Analytics events (Phase 8 list) + consent doc | PLANNED | 8 |
| Performance + accessibility pass | PLANNED | 9 |
| Testing evidence | PLANNED | 10 |

## Known non-code blockers (owner input)

These do not block Phases 2–4 but block publishing certain elements:

- Which package the **USD 650** from-price applies to, and the **single-supplement
  amount** (until then every price stays "Price on request").
- **Social Escape departure dates** + event (needed to publish a departure page).
- Confirmed **hotel names**, **room categories**, **team photos**, **payment and
  cancellation policies**, **company legal details**.

Tracked in `docs/HANDOVER.md` (produced at the end of the project).

## Pre-existing issues (not regressions from Phase 1)

- `npx eslint` reports unused vars and a `react-hooks/set-state-in-effect` error in
  `src/components/sections/experiences/StickyBookingPanel.tsx`. These predate
  Phase 1 (verified via `git diff`) and are untouched; the build does not run ESLint.
- 32 missing festival itinerary-day images (pre-existing `festival:check` warnings;
  image blocks hide when a file is missing).
