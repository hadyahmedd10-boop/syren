/**
 * Build-time button-contrast gate (§1).
 *
 * Reads the semantic button/colour tokens from `src/app/globals.css` for the
 * light (`:root`) and dark (`.dark`) themes and fails the build when any button
 * pair drops below the WCAG 2.1 AA thresholds:
 *
 *   - button text on its own surface          >= 4.5 : 1
 *   - button border / focus ring / boundary   >= 3   : 1
 *
 * This is the fast, deterministic gate that runs on every build (no browser).
 * The full rendered audit — every button, chip, badge, tab and sticky-bar
 * control in both themes at 390 and 1440 px — lives in
 * `scripts/audit-contrast.mjs` (`npm run audit:contrast`) and also exits 1 on any
 * failure. See docs/CONTRAST.md.
 *
 * Exit code 1 on any failing pair so `npm run build` stops.
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const CSS_PATH = resolve(__dirname, "..", "src", "app", "globals.css");

const TEXT_MIN = 4.5;
const GRAPHIC_MIN = 3;

/** Parse a hex (#rgb, #rrggbb) or rgb()/rgba() colour into {r,g,b,a}. */
function parseColor(value) {
  const v = value.trim();
  const hex = v.match(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
  if (hex) {
    let h = hex[1];
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
      a: 1,
    };
  }
  const rgb = v.match(/^rgba?\(([^)]+)\)$/i);
  if (rgb) {
    const parts = rgb[1].split(/[,/\s]+/).filter(Boolean).map(Number);
    return { r: parts[0], g: parts[1], b: parts[2], a: parts[3] ?? 1 };
  }
  throw new Error(`Unsupported colour: ${value}`);
}

/** Composite a possibly-translucent colour over an opaque base. */
function over(fg, bg) {
  const a = fg.a;
  return {
    r: fg.r * a + bg.r * (1 - a),
    g: fg.g * a + bg.g * (1 - a),
    b: fg.b * a + bg.b * (1 - a),
    a: 1,
  };
}

function channel(c) {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function luminance({ r, g, b }) {
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

/** Extract the declarations of a CSS block whose selector line contains `needle`. */
function readBlock(css, needle) {
  const lines = css.split(/\r?\n/);
  const start = lines.findIndex((line) => line.includes(needle));
  if (start === -1) throw new Error(`Selector not found: ${needle}`);
  const body = [];
  for (let i = start; i < lines.length; i += 1) {
    const line = lines[i];
    if (i > start && line.includes("{")) break;
    if (line.includes("{")) continue;
    if (line.includes("}")) break;
    body.push(line);
  }
  const vars = {};
  for (const line of body) {
    const m = line.match(/(--[a-z0-9-]+)\s*:\s*([^;]+);/i);
    if (m) vars[m[1]] = m[2].trim();
  }
  return vars;
}

const css = readFileSync(CSS_PATH, "utf8");
// `:root {` is the light theme; the `.dark {` block is the dark theme.
const light = readBlock(css, ":root {");
const dark = readBlock(css, ".dark {");

function check(themeName, vars) {
  const base = parseColor(vars["--background"]);
  const surface = parseColor(vars["--surface"] ?? vars["--background"]);
  const primaryBg = parseColor(vars["--btn-primary-bg"]);
  const primaryFg = parseColor(vars["--btn-primary-fg"]);
  const primaryHover = parseColor(vars["--btn-primary-bg-hover"]);
  const secondaryFg = parseColor(vars["--btn-secondary-fg"]);
  const secondaryBorder = over(parseColor(vars["--btn-secondary-border"]), base);
  const focusRing = parseColor(vars["--focus-ring"]);
  const primaryBorder = parseColor(vars["--btn-primary-border"]);
  // §6 additions — the "What's included" text trigger and the inclusions dialog.
  const textBtnFg = parseColor(vars["--btn-text-fg"]);
  const textBtnFgHover = parseColor(vars["--btn-text-fg-hover"]);
  const dialogHeaderBg = parseColor(vars["--dialog-header-bg"]);
  const dialogHeaderFg = parseColor(vars["--dialog-header-fg"]);
  const dialogHairline = over(parseColor(vars["--dialog-hairline"]), dialogHeaderBg);

  // Text pairs must clear 4.5:1; graphical pairs 3:1.
  const pairs = [
    ["btn text on gold (default)", primaryFg, primaryBg, TEXT_MIN],
    ["btn text on gold (hover)", primaryFg, primaryHover, TEXT_MIN],
    ["btn text on gold (on surface)", primaryFg, over(primaryBg, surface), TEXT_MIN],
    ["secondary btn text on background", secondaryFg, base, TEXT_MIN],
    ["secondary btn border on background", secondaryBorder, base, GRAPHIC_MIN],
    ["focus ring on background", focusRing, base, GRAPHIC_MIN],
    ["primary btn border on background", primaryBorder, base, GRAPHIC_MIN],
    ["inclusions trigger text on background", textBtnFg, base, TEXT_MIN],
    ["inclusions trigger text on background (hover)", textBtnFgHover, base, TEXT_MIN],
    ["dialog header text on header band", dialogHeaderFg, dialogHeaderBg, TEXT_MIN],
    ["dialog header hairline on header band", dialogHairline, dialogHeaderBg, GRAPHIC_MIN],
  ];

  const failures = [];
  const rows = [];
  for (const [label, fg, bg, min] of pairs) {
    const ratio = contrast(fg, bg);
    const pass = ratio >= min;
    rows.push({ label, ratio, min, pass });
    if (!pass) failures.push({ label, ratio, min });
  }
  return { themeName, rows, failures };
}

const results = [check("light", light), check("dark", dark)];
const allFailures = results.flatMap((r) => r.failures.map((f) => ({ ...f, theme: r.themeName })));

const fmt = (n) => `${n.toFixed(2)}:1`;

console.log("🔎 Button-contrast gate (semantic tokens, light + dark)\n");
for (const r of results) {
  console.log(`  ${r.themeName}`);
  for (const row of r.rows) {
    console.log(
      `    ${row.pass ? "✓" : "✗"} ${row.label.padEnd(38)} ${fmt(row.ratio).padStart(9)}  (>= ${row.min}:1)`
    );
  }
  console.log("");
}

if (allFailures.length > 0) {
  console.error("❌ Button-contrast gate failed:\n");
  for (const f of allFailures) {
    console.error(`   ${f.theme}: ${f.label} — ${fmt(f.ratio)}, need ${f.min}:1`);
  }
  console.error("\n   Fix the semantic tokens in src/app/globals.css for both themes.");
  process.exit(1);
}

console.log("✅ Button-contrast gate passed — every token pair clears the thresholds.");
