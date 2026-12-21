#!/usr/bin/env node
/**
 * Validate the festival itinerary content.
 *
 *   npm run festival:check
 *
 * Walks every `content/festival-packages/<slug>/` folder (excluding `_template`)
 * and checks the config + itinerary files with zod, plus the shared copy rules:
 *   - required fields present, ISO dates, a non-empty verifiedShowDates list,
 *     valid tiersEnabled values and a positive-integer stay length;
 *   - no prices, hotel-name claims or forbidden ticket phrases anywhere.
 *
 * Missing image files are WARNINGS only (exit 0). Schema/validation errors print
 * and exit 1. Always prints a summary.
 */
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";

const CONTENT_ROOT = path.join(process.cwd(), "content", "festival-packages");
const IMAGES_ROOT = path.join(process.cwd(), "public", "images", "festival-travel");
const TEMPLATE_SLUG = "_template";

const TIERS = ["essentials", "signature", "full"];
const TIER_DIR = { essentials: "essentials", signature: "signature", full: "full-experience" };
const DAY_TYPES = ["arrival", "free", "tour", "show", "rest", "departure"];

const iso = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "must be an ISO date (YYYY-MM-DD)");
const nonEmpty = z.string().min(1, "is required");
const httpUrl = z
  .string()
  .refine((value) => /^https?:\/\//i.test(value), "must be an http(s) URL");

const configSchema = z.object({
  eventSlug: nonEmpty,
  verifiedShowDates: z.array(iso).min(1, "must contain at least one verified show date"),
  stayWindow: z.object({
    checkIn: iso,
    checkOut: iso,
    nights: z.number().int("must be a whole number").positive("must be greater than zero"),
  }),
  nights: z.number().int("must be a whole number").positive("must be greater than zero"),
  tiersEnabled: z.array(z.enum(TIERS)).min(1, "must enable at least one tier"),
  officialLinks: z.array(z.object({ label: nonEmpty, url: httpUrl })),
  region: z.enum(["giza", "other"]),
});

const daySchema = z.object({
  id: nonEmpty,
  order: z.number().int("must be a whole number").positive("must be greater than zero"),
  type: z.enum(DAY_TYPES),
  title: nonEmpty,
  summary: nonEmpty,
  details: z.array(z.string()),
  badges: z.array(z.string()),
  optional: z.boolean(),
  included: z.boolean(),
  image: nonEmpty,
  imageAlt: nonEmpty,
});
const itinerarySchema = z.array(daySchema).min(1, "must contain at least one day");

const inspirationSchema = z.array(z.object({ label: nonEmpty, href: nonEmpty }));

const PRICE_RE = /\$\s?\d|price\s*[:=]?\s*\d/i;
const HOTEL_RE =
  /(hilton|marriott|marriot|four seasons|ritz|sheraton|steigenberger|mövenpick|movenpick|sofitel|fairmont|kempinski|hyatt|conrad|waldorf|regis|méridien|meridien|pullman|novotel|westin|radisson|intercontinental)/i;
const FORBIDDEN_PHRASES = [
  "subject to the tier",
  "priced separately",
  "we never resell",
  "no markup",
  "not sold by syren",
];

function readJson(file) {
  try {
    if (!fs.existsSync(file)) return { ok: false, error: "file is missing" };
    return { ok: true, data: JSON.parse(fs.readFileSync(file, "utf-8")) };
  } catch (err) {
    return { ok: false, error: `could not parse JSON (${err.message})` };
  }
}

function zodIssues(error) {
  return error.issues.map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`);
}

function collectStrings(value, out = []) {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) for (const item of value) collectStrings(item, out);
  else if (value && typeof value === "object") for (const item of Object.values(value)) collectStrings(item, out);
  return out;
}

function scanCopy(data, fileLabel, errors) {
  for (const text of collectStrings(data)) {
    if (PRICE_RE.test(text)) {
      errors.push(`${fileLabel}: contains price-like text "${text}"`);
    }
    if (HOTEL_RE.test(text)) {
      errors.push(`${fileLabel}: contains a hotel-name claim "${text}"`);
    }
    const lower = text.toLowerCase();
    for (const phrase of FORBIDDEN_PHRASES) {
      if (lower.includes(phrase)) {
        errors.push(`${fileLabel}: contains forbidden phrase "${phrase}"`);
      }
    }
  }
}

function checkEvent(slug, dir) {
  const errors = [];
  const warnings = [];

  // --- package.config.json ---
  const configFile = path.join(dir, "package.config.json");
  const configRead = readJson(configFile);
  let config = null;
  if (!configRead.ok) {
    errors.push(`package.config.json: ${configRead.error}`);
  } else {
    const parsed = configSchema.safeParse(configRead.data);
    if (!parsed.success) {
      for (const issue of zodIssues(parsed.error)) errors.push(`package.config.json: ${issue}`);
    } else {
      config = parsed.data;
      scanCopy(config, "package.config.json", errors);
      // stayWindow.nights must be a positive integer covering the window.
      const { checkIn, checkOut, nights } = config.stayWindow;
      const span = (new Date(checkOut) - new Date(checkIn)) / 86_400_000;
      if (Number.isFinite(span) && span !== nights) {
        errors.push(
          `package.config.json: stayWindow.nights (${nights}) does not match checkIn→checkOut (${span} nights)`
        );
      }
      if (config.nights !== nights) {
        errors.push(
          `package.config.json: top-level nights (${config.nights}) must match stayWindow.nights (${nights})`
        );
      }
    }
  }

  // --- itineraries ---
  const itineraries = { essentials: null, signature: null };
  for (const tier of ["essentials", "signature"]) {
    const file = path.join(dir, `${tier}.itinerary.json`);
    const read = readJson(file);
    if (!read.ok) {
      errors.push(`${tier}.itinerary.json: ${read.error}`);
      continue;
    }
    const parsed = itinerarySchema.safeParse(read.data);
    if (!parsed.success) {
      for (const issue of zodIssues(parsed.error)) errors.push(`${tier}.itinerary.json: ${issue}`);
      continue;
    }
    scanCopy(parsed.data, `${tier}.itinerary.json`, errors);
    itineraries[tier] = parsed.data;
  }

  // --- full-experience.json (inspiration links) ---
  const fullFile = path.join(dir, "full-experience.json");
  const fullRead = readJson(fullFile);
  if (!fullRead.ok) {
    errors.push(`full-experience.json: ${fullRead.error}`);
  } else {
    const parsed = inspirationSchema.safeParse(fullRead.data);
    if (!parsed.success) {
      for (const issue of zodIssues(parsed.error)) errors.push(`full-experience.json: ${issue}`);
    } else {
      scanCopy(parsed.data, "full-experience.json", errors);
    }
  }

  // --- missing images (warnings only) ---
  for (const tier of ["essentials", "signature"]) {
    const days = itineraries[tier];
    if (!days) continue;
    for (const day of days) {
      const file = path.join(IMAGES_ROOT, slug, TIER_DIR[tier], day.image);
      if (!fs.existsSync(file)) {
        warnings.push(`missing image: public/images/festival-travel/${slug}/${TIER_DIR[tier]}/${day.image}`);
      }
    }
  }

  return { errors, warnings };
}

function main() {
  if (!fs.existsSync(CONTENT_ROOT)) {
    console.error(`festival:check — content folder not found: ${CONTENT_ROOT}`);
    process.exit(1);
  }

  const slugs = fs
    .readdirSync(CONTENT_ROOT, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== TEMPLATE_SLUG)
    .map((entry) => entry.name)
    .sort();

  let totalErrors = 0;
  let totalWarnings = 0;
  const failed = [];

  for (const slug of slugs) {
    const { errors, warnings } = checkEvent(slug, path.join(CONTENT_ROOT, slug));
    totalErrors += errors.length;
    totalWarnings += warnings.length;

    if (errors.length > 0) {
      failed.push(slug);
      console.error(`✗ ${slug}`);
      for (const message of errors) console.error(`    ERROR  ${message}`);
    } else {
      console.log(`✓ ${slug}`);
    }
    for (const message of warnings) console.warn(`    WARN   ${message}`);
  }

  console.log("");
  console.log(
    `festival:check — ${slugs.length} event(s) checked, ${totalErrors} error(s), ${totalWarnings} warning(s).`
  );

  if (totalErrors > 0) {
    console.error(`Failed: ${failed.join(", ")}`);
    process.exit(1);
  }
  console.log("All festival content passed validation.");
}

main();
