# SCRUB — strange-symbol, placeholder and link-text audit

Evidence for **FIX PASS 2, Section 2**: every odd symbol, word, placeholder and
raw-URL link text on the audited pages was found by rendering the pages headless
(Playwright, 390 px and 1440 px) and dumping visible text, link text and
accessible names — not by guessing.

Audited routes: `/events`, `/pyramids-events`, `/events?past=1`,
`/anyma-egypt-2027`, `/social-escape`, `/social-escape/anyma-pyramids`.

Automated checks (all passed, `flags: []` at both widths):

- placeholders — `Loading events…`, `undefined`, `null`, `NaN`, `[object Object]`,
  `TODO`, `lorem`, `Photo coming soon`
- mojibake — `Ã`, `â€`, `�`
- doubled / stray bullets — `- •`, `• •`
- raw-URL link text — `https://wa.me/…`, social URLs
- alt text appending `Egypt Event` or repeating the title

---

## Before → after

| # | Page / element | Before | After | Status |
|---|---|---|---|---|
| 1 | `/events` — every event card (incl. "Events by the Pyramids" rail) | Card carried a **"Book travel package"** button | Button removed; the card is a single link to the event page | DONE |
| 2 | `/events` — "Book travel package" text anywhere on the hub | Present on cards | **Absent** on `/events` and `/pyramids-events` | DONE |
| 3 | Event pages — "Book travel package" / "View travel packages" | — | **Kept** on `/events/[slug]`, `/anyma-egypt-2027`, `/starlight-festival-egypt`, `/zamna-egypt-travel`, `/festival-travel-egypt/[slug]` and the sticky bottom bar | DONE |
| 4 | Event card link text + `alt` | `"<title>Egypt Event"` / repeated title fragments | `"<Event name>, <Month d–d, yyyy>, <City>"` (single `cardLabel()`) | DONE |
| 5 | Floating WhatsApp button — accessible name + tooltip | `"Chat with us on WhatsApp"` | `"Chat with Syren on WhatsApp"` | DONE |
| 6 | Homepage + `FeaturedEvent` images — `alt` | bare title | `[title, displayDate, city].filter(Boolean).join(", ")` | DONE |
| 7 | `/social-escape` `<title>` | `"The Social Escape \| Syren Egypt \| Syren Egypt"` (root template applied twice) | `"The Social Escape \| Syren Egypt"` (absolute title) | DONE |
| 8 | Package comparison — "Optional tour add-ons" (all tiers) | `"Included"` (contradicted "Optional add-ons … Not included") | `"Available on request, quoted separately"` | DONE |
| 9 | Package comparison — "Concert tickets" | duplicated group heading **and** row | single row kept | DONE |
| 10 | Itinerary — "Illustrative itinerary. Final plan confirmed in writing." | shown regardless of verification | shown **only** when `verified: false` (`itineraryVerified` in data) | DONE |

---

## Allowed exceptions that MUST stay (verified present, not flagged)

| Symbol | Where | Why it stays |
|---|---|---|
| `Æ` | "ÆDEN MILLENNIUM" (Anyma) | part of the official show name |
| `\|` | "Zamna Giza \| 10th Anniversary World Tour" | part of the official event name |
| `→` | Path Chooser links ("See the packages →", "Explore The Social Escape →", "Design it on WhatsApp →") | renders as a real arrow glyph on the Path Chooser links |
| `•` | list-item markers inside Social Escape lists | intended bullet glyph, single — never doubled |

---

## Link-text notes (reviewed, no change required)

- `FloatingWhatsAppFab`, Footer and Contact links expose descriptive accessible
  names ("Chat with Syren on WhatsApp", "Follow Syren on Instagram",
  "Connect with Syren on LinkedIn", "Contact Syren via WhatsApp",
  "Email Syren") — no raw `https://wa.me/…` or social URL is used as link text.
- `/anyma-egypt-2027` key facts link to the **official event page** and the
  **official visa site**; their link text is the domain ("anyma.com",
  "visa2egypt.gov.eg") under a descriptive label ("Official event page",
  "Official visa portal"). These are legitimate official external links, not
  social/WhatsApp links, and are outside the Section 2 rule.
- "Read the full Essentials guide →" / "Read the full Signature guide →" now
  point to a real in-page anchor (`#itinerary`) — kept.

---

## Method

The audit script rendered each route at both widths, extracted
`document.title`, the meta description, the canonical URL, the robots meta, every
`<a>` accessible name and every `<img alt>`, then regex-matched the placeholder,
mojibake, doubled-bullet, raw-URL and "Egypt Event" patterns. Result: **zero
flags on every route at both widths.** The script and its JSON output were
temporary and were removed after the run.
