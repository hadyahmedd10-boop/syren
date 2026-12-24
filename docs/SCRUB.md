# SCRUB — removed and de-duplicated copy (PASS 5)

This log records every sentence, block or repeated line that was **removed**,
**relocated** or **de-duplicated** during PASS 5 (§A–§H). Nothing was rewritten
to change meaning, and no claim was added.

Legend: **Removed** = deleted entirely · **Relocated** = moved to appear once ·
**Relabelled** = wording corrected to match the data.

---

## 1. Package pages — sections removed (§A)

Removed on `/anyma-egypt-2027`, `/shakira-egypt-2027`, `/starlight-festival-egypt`,
`/zamna-egypt-travel`, `/festival-travel-egypt/recap-festival` and the shared
`FestivalLanding` / `PackageSections` template:

| Removed block | Was | Now |
|---|---|---|
| **Event details** | A section listing stay windows and the official-event block | Removed. The one-line hero statement ("Official event: <link> · Syren is your local travel coordinator, not the organiser") remains and carries the official ticket link. |
| **Getting there and your transfers** | A section with the transfer calculator | Removed. |
| **Planning from the US or UK?** | A section for US/UK travellers | Removed. |
| **Optional Cairo and Giza days** | A plain-text add-on block | Removed — replaced by the Experiences carousel (§B). |
| Short show-date overview under the hero | Repeated the show dates already in the hero and the package cards (titled e.g. "Zamna Giza: 21–23 May 2027") | Removed where the dates and CTA already exist in the hero and package cards. |

Dead data wiring, anchors, in-page links and JSON-LD that pointed at the removed
sections were removed with them. **"Where to stay"** was kept.

---

## 2. Package pages — repeated copy de-duplicated (§F.2, §H.1)

Applied to **every** package page (not only Zamna):

| Repeated line | Where it appeared | Disposition |
|---|---|---|
| Concert-tickets sentence | Per package card and in the inclusions pop-up | **Relocated** — rendered **once** per page in the "Concert tickets" block (`PackageSections.tsx`); the pop-up's "Tickets" group is filtered out. |
| "Optional tour add-ons" | Inside the pop-up's **Included** list | **Relocated** — moved to its own **"Add-ons (quoted separately)"** group; removed from Included. |
| Full Experience features | Listed as **"Not in this package"** for Essentials and Signature | **Removed** from that list; now shown under **"Available in Egypt, the full experience"**. |
| "…inclusions are confirmed in writing…" | Twice near the package cards | **Relocated** — stated **once**, under the cards. |
| Package lead paragraph | `summary` **and** `packagesIntro` rendered as two paragraphs | **Relocated** — one intro paragraph under the packages heading. |
| Add-on list | Plain-text list **and** the pop-up | **Relocated** — one add-on list (the Experiences carousel). |
| Show dates | Repeated across the page | **Relocated** — dates appear once, in the hero and the package-card chips. |

---

## 3. Package pages — stale copy corrected (§F.5, §H.1)

| Old | New | File |
|---|---|---|
| "Hotel details and prices are shared when you enquire." | "Hotel confirmed in writing when you enquire." | `src/data/packageTemplates.ts` (`PACKAGE_NOTES`) |
| "Final price confirmed in writing before payment." | "Stay length and final price confirmed in writing." | `src/data/packageTemplates.ts` (`PRICE_CONFIRMED_LINE`) |

---

## 4. Group Travel Experience pages (§C)

Removed on `/group-travel-experience/starlight-festival-2027`,
`/group-travel-experience/anyma-pyramids`,
`/group-travel-experience/zamna-giza-10th-anniversary`,
`/group-travel-experience/shakira-live-performance`:

| Removed block | Reason |
|---|---|
| Two **duplicate** "Customise Your Experience" blocks | Exactly one kept, at the end. |
| **"Your room, your rules"** and **"Arrival and departure"** | Facts moved into "What is included — and what is not" / "Before you book". |
| **"Who it is for"** | Content already covered by the hero and "Why travel this way". |
| **"What travellers say"** | No real, permitted reviews to show. |
| Closing **"Travel alone. Arrive together."** CTA block and **"See all departures"** | Duplicated the hero and the hub. |

The room/price sentence — "your own room, never paired with a stranger; prices are
per person based on 2 sharing; a single supplement may apply and is confirmed in
writing" — was **relocated** into **"What is included — and what is not"** and now
appears **once** on the page.

---

## 5. Audit fixes (§F)

| Item | Disposition |
|---|---|
| "What's included" pop-up | Split into **Included**, **Add-ons (quoted separately)** and **Available in Egypt, the full experience**. |
| Testimonials heading | **Relabelled** to "Traveller feedback"; Trustpilot badge and per-card "Read on Trustpilot" links removed unless `sourceUrl` exists; one "Read our reviews on Trustpilot" link kept. |
| Zamna price/nights | Nights stay in the **chips**; the price block shows the price and **"Stay length and final price confirmed in writing"** — no night count beside the price. |

---

## 6. Dead anchors and links (§H.3)

Checked `#event-details`, `#transfers`, `#us-uk`, `#compare`, `#optional-days`,
`#getting-there`, `#planning`, `#addons` and similar across `src/`. None remain:
every in-page `href="#…"` targets a section that still exists (`#packages`,
`#upcoming-events`, `#customise`, `#map-of-syren`, `#not-included`).
