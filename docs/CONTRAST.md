# Button & control contrast — §1 audit

Every interactive control (button, link-button, chip, badge, tab, filter, input
and sticky-bar control) is measured in **light and dark** mode, at **390 px and
1440 px**, in the default, hover, focus-visible, active and disabled states.

Two complementary checks exist:

| Check | What it does | Where |
| --- | --- | --- |
| **Build gate** (`npm run check:contrast`) | Reads the semantic tokens from `src/app/globals.css` for `:root` and `.dark`, computes the WCAG ratio of every button token pair and **exits 1** (failing `npm run build`) when text drops below 4.5:1 or a border / focus ring / boundary drops below 3:1. Runs on every build, no browser. | `scripts/check-button-contrast.mjs` |
| **Rendered audit** (`npm run audit:contrast`) | Playwright + `sharp`: loads each page, toggles the real theme, walks every control with CDP `CSS.forcePseudoState` for hover / focus-visible / active / disabled, samples the rendered pixels and **exits 1** on any failure. | `scripts/audit-contrast.mjs` |

Thresholds (WCAG 2.1 AA): text **≥ 4.5:1** (large text ≥ 3:1); button border,
focus ring and component boundary **≥ 3:1** against their surroundings.

## Root cause

The light-mode failures were all one class of bug: a control that hard-coded a
light foreground (`text-white/50` / `rgb(253,253,251)`) on a light surface
(`rgb(247,244,234)`), giving **1.08:1**. They were fixed at the root by driving
every control from semantic tokens (`--btn-primary-bg`, `--btn-primary-fg`,
`--btn-primary-border`, `--btn-secondary-border`, `--focus-ring`, `--on-image-fg`)
defined for **both** themes, and by removing the hard-coded text colour.

Gold is always a *surface* with **dark ink** in both themes; gold is never used
as text on ivory. Outline buttons switch border and text with the theme.

## Before (commit 3c8b803 baseline) — `docs/contrast-before.txt`

Audit scope: `/events`, `/anyma-egypt-2027`, `/starlight-festival-egypt`,
`/zamna-egypt-travel`, `/social-escape`, `/social-escape/*`.

| URL | Mode | Width | State | Ratio | Need | Selector | Foreground → Background |
| --- | --- | --- | --- | --- | --- | --- | --- |
| /social-escape | light | 390 | default | 1.08:1 | 4.5:1 | `button.min-h-[44px]` | `rgb(253,253,251)` → `rgb(247,244,234)` |
| /social-escape | light | 390 | default | 1.08:1 | 4.5:1 | `button.min-h-[44px]` | `rgb(253,253,251)` → `rgb(247,244,234)` |
| /social-escape/anyma-pyramids | light | 390 | default | 1.08:1 | 4.5:1 | `button.min-h-[44px]` | `rgb(253,253,251)` → `rgb(247,244,234)` |
| /social-escape/anyma-pyramids | light | 1440 | default | 1.08:1 | 4.5:1 | `button.min-h-[44px]` | `rgb(253,253,251)` → `rgb(247,244,234)` |

**40 failure(s)** — all identical: the CustomiseBlock choice chips
("Solo traveller", "A couple", "Group transfer / Arrive by 12:00",
"Private airport transfer / At an extra charge") rendered light text on ivory in
light mode. No failures were found in dark mode or on the package pages.

## After — `docs/contrast-after.txt`

Fix: `src/components/sections/social-escape/CustomiseBlock.tsx` chip helper
`text-white/50` → `text-text-secondary`; plus the semantic-token work in
`src/app/globals.css` (a darker-gold keyline `--btn-primary-border` on the filled
button so its boundary clears 3:1 on ivory, and `--btn-secondary-border` raised
to `rgba(26,20,16,0.5)`).

| Scope | Result |
| --- | --- |
| URLs audited | 11 (`/events`, `/anyma-egypt-2027`, `/starlight-festival-egypt`, `/zamna-egypt-travel`, `/social-escape`, `/social-escape/{anyma-pyramids,zamna-giza-10th-anniversary,starlight-festival-2027,shakira-live-performance}`, `/solo-travel-egypt-festivals`, `/festival-travel-egypt/shakira-live-performance`) |
| Modes × widths | light + dark × 390 + 1440 (page + menu + overlays per pass) |
| Elements measured | **3786** |
| Failures | **0** — `✅ Contrast audit passed — no failures.` |

### Static token gate (`npm run check:contrast`)

| Pair | Light | Dark | Threshold |
| --- | --- | --- | --- |
| btn text on gold (default) | 7.75:1 | 8.61:1 | ≥ 4.5 |
| btn text on gold (hover) | 9.11:1 | 10.13:1 | ≥ 4.5 |
| secondary btn text on background | 17.18:1 | 15.09:1 | ≥ 4.5 |
| secondary btn border on background | 3.41:1 | 3.14:1 | ≥ 3 |
| focus ring on background | 6.76:1 | 5.64:1 | ≥ 3 |
| primary btn border on background | 4.61:1 | 11.94:1 | ≥ 3 |

All pass. `npm run build` now runs this gate first and stops on any regression.

### Overlays / images

Buttons placed over photos sit inside `.on-dark` (or a scrim), where
`--on-image-fg` is white on a `--on-image-scrim` (`rgba(0,0,0,0.55)` light /
`0.6` dark), so they pass on any image. The hero secondary button adds its own
dark scrim (`.on-dark .syren-btn-secondary`) for the same reason.

## PASS 4 §6 — "What's included" trigger + inclusions dialog

The package card's inclusion bullet list was replaced by a small text-style
button **"What's included"** that opens a native `<dialog>` (centred dialog on
desktop, bottom sheet on mobile). Both new controls are driven by semantic
tokens defined for **both** themes and were added to the build gate
(`scripts/check-button-contrast.mjs`):

| Token | Light (`:root`) | Dark (`.dark`) |
| --- | --- | --- |
| `--btn-text-fg` (trigger, default) | `#5E4E1A` | `#C9A84C` |
| `--btn-text-fg-hover` | `#1a1410` | `#E4C766` |
| `--dialog-header-bg` | `#0A2540` | `#0A2540` |
| `--dialog-header-fg` | `#FFFFFF` | `#FFFFFF` |
| `--dialog-hairline` | `rgba(201,168,76,0.7)` | `rgba(201,168,76,0.7)` |

New gate pairs (all pass):

| Pair | Light | Dark | Threshold |
| --- | --- | --- | --- |
| inclusions trigger text on background | 7.67:1 | 8.66:1 | ≥ 4.5 |
| inclusions trigger text on background (hover) | 17.18:1 | 11.94:1 | ≥ 4.5 |
| dialog header text on header band | 15.54:1 | 15.54:1 | ≥ 4.5 |
| dialog header hairline on header band | 3.99:1 | 3.99:1 | ≥ 3 |

On a fixed dark band (`.on-dark`, e.g. the Full Experience card) the trigger
falls back to `--accent-gold-ink`, which maps to the brand gold there.

## PASS 5 §B/§C — carousel + group enquiry form controls

The Experiences carousel and the group enquiry form add new controls; every one
is driven by the existing semantic tokens, so the build gate (`npm run
check:contrast`) covers them:

| Control | Styling | Notes |
| --- | --- | --- |
| Carousel arrows | `border-border text-text-primary`, hover `text-accent-gold-ink` | Same token pairs as the secondary button. |
| "Special package rate" badge | `bg-accent-gold text-black` | Gold surface with **dark ink in both themes** — matches the package tier badge. |
| Card "+/-" toggle | `bg-black/40 text-white` over the image | White on a black scrim; icon only, `aria-label` present. |
| "Add to my trip" / "View tour" | `text-accent-gold-ink` / `text-text-primary` on the card surface | Token-driven in both themes. |
| Enquiry-form chips | `border-accent-gold bg-accent-gold/15 text-accent-gold-ink` (active) / `border-border text-text-secondary` (idle) | Identical to the retired `CustomiseBlock` chip helper. |
| Inputs / selects | `border-border bg-background text-text-primary` | Token-driven. |

No new token was added; no hard-coded light foreground remains. The carousel's
gold badge was changed from `text-accent-gold-ink` (gold-on-gold in dark mode)
to `text-black` so it clears AA in both themes.

