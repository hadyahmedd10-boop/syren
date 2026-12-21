/**
 * Festival itinerary content loader (server-only).
 *
 * Reads hand-written itinerary content from `content/festival-packages/<slug>/`
 * at request/build time and returns it as fully typed data. Every folder holds:
 *
 *   - `package.config.json`      — event config (show dates, stay window, tiers, links)
 *   - `essentials.itinerary.json`— day-by-day days for the Essentials tier
 *   - `signature.itinerary.json` — day-by-day days for the Signature tier
 *   - `full-experience.json`     — inspiration links for the Full Experience tier
 *
 * When an event has no folder of its own the parsed `_template` is returned
 * instead (`source: "template"`), so callers always get something to render and
 * a brand-new event never breaks a page.
 *
 * The loader touches the filesystem, so it is Node-only: it is guarded so it
 * never runs (and never reads `fs`) in a client bundle, and it must not be
 * imported from a client component. It mirrors the server-only convention used by
 * `src/lib/repoContent.ts`.
 */

import fs from "fs";
import path from "path";
import { z } from "zod";

/** Repository location of the content folders. */
export const FESTIVAL_CONTENT_REPO_DIR = "content/festival-packages";
export const FESTIVAL_CONTENT_ROOT = path.join(process.cwd(), FESTIVAL_CONTENT_REPO_DIR);
export const FESTIVAL_CONTENT_TEMPLATE_SLUG = "_template";
export const FESTIVAL_CONTENT_PLACEHOLDER_SLUG = "example-event";

export const FESTIVAL_CONTENT_TIERS = ["essentials", "signature", "full"] as const;
export type FestivalContentTier = (typeof FESTIVAL_CONTENT_TIERS)[number];

export const FESTIVAL_DAY_TYPES = [
  "arrival",
  "free",
  "tour",
  "show",
  "rest",
  "departure",
] as const;
export type FestivalDayType = (typeof FESTIVAL_DAY_TYPES)[number];

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const iso = z.string().regex(ISO_DATE, "must be an ISO date (YYYY-MM-DD)");
const nonEmpty = z.string().min(1);
const httpUrl = z.string().refine((value) => /^https?:\/\//i.test(value), "must be an http(s) URL");

/** Validators, kept in step with the copy rules enforced by `scripts/festival-check.mjs`. */
export const festivalConfigSchema = z.object({
  eventSlug: nonEmpty,
  verifiedShowDates: z.array(iso).min(1),
  stayWindow: z.object({
    checkIn: iso,
    checkOut: iso,
    nights: z.number().int().positive(),
  }),
  nights: z.number().int().positive(),
  tiersEnabled: z.array(z.enum(FESTIVAL_CONTENT_TIERS)).min(1),
  officialLinks: z.array(z.object({ label: nonEmpty, url: httpUrl })),
  region: z.enum(["giza", "other"]),
});

export const festivalDaySchema = z.object({
  id: nonEmpty,
  order: z.number().int().positive(),
  type: z.enum(FESTIVAL_DAY_TYPES),
  title: nonEmpty,
  summary: nonEmpty,
  details: z.array(z.string()),
  badges: z.array(z.string()),
  optional: z.boolean(),
  included: z.boolean(),
  image: nonEmpty,
  imageAlt: nonEmpty,
});

export const festivalItinerarySchema = z.array(festivalDaySchema).min(1);

export const festivalInspirationLinkSchema = z.object({ label: nonEmpty, href: nonEmpty });

export const festivalInspirationSchema = z.array(festivalInspirationLinkSchema);

export type FestivalContentConfig = z.infer<typeof festivalConfigSchema>;
export type FestivalContentDay = z.infer<typeof festivalDaySchema>;
export type FestivalInspirationLink = z.infer<typeof festivalInspirationLinkSchema>;

export interface FestivalContent {
  /** The slug the caller asked for. */
  slug: string;
  /** Whether the data came from a bespoke folder or the `_template` fallback. */
  source: "bespoke" | "template";
  /** Folder the data was read from (relative to the repo root). */
  folder: string;
  config: FestivalContentConfig | null;
  essentials: FestivalContentDay[];
  signature: FestivalContentDay[];
  fullExperience: FestivalInspirationLink[];
  /** Validation issues encountered while loading (empty when the folder is valid). */
  errors: string[];
}

const cache = new Map<string, FestivalContent | null>();
let eventSlugIndex: Record<string, string> | null = null;

function isNodeRuntime(): boolean {
  return (
    typeof process !== "undefined" && Boolean(process.versions?.node) && typeof window === "undefined"
  );
}

function readText(file: string): string | null {
  try {
    if (!fs.existsSync(file)) return null;
    return fs.readFileSync(file, "utf-8");
  } catch {
    return null;
  }
}

function readJson<T>(file: string, substituteSlug?: string): T | null {
  const raw = readText(file);
  if (raw === null) return null;
  const text = substituteSlug
    ? raw.split(FESTIVAL_CONTENT_PLACEHOLDER_SLUG).join(substituteSlug)
    : raw;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

/** Map of config.eventSlug → bespoke folder name, so an event slug can resolve
 *  to a folder whose name differs from the event slug (e.g. zamna-giza-2027). */
function getEventSlugIndex(): Record<string, string> {
  if (eventSlugIndex) return eventSlugIndex;
  const map: Record<string, string> = {};
  try {
    if (fs.existsSync(FESTIVAL_CONTENT_ROOT)) {
      for (const entry of fs.readdirSync(FESTIVAL_CONTENT_ROOT, { withFileTypes: true })) {
        if (!entry.isDirectory() || entry.name === FESTIVAL_CONTENT_TEMPLATE_SLUG) continue;
        const config = readJson<{ eventSlug?: unknown }>(
          path.join(FESTIVAL_CONTENT_ROOT, entry.name, "package.config.json")
        );
        if (config && typeof config.eventSlug === "string" && config.eventSlug) {
          map[config.eventSlug] = entry.name;
        }
      }
    }
  } catch {
    /* ignore — fall back to the template */
  }
  eventSlugIndex = map;
  return map;
}

function loadFolder(folderName: string, source: "bespoke" | "template", slug: string): FestivalContent {
  const dir = path.join(FESTIVAL_CONTENT_ROOT, folderName);
  const substitute = source === "template" ? slug : undefined;
  const errors: string[] = [];

  const rawConfig = readJson<unknown>(path.join(dir, "package.config.json"), substitute);
  let config: FestivalContentConfig | null = null;
  if (rawConfig === null) {
    errors.push("package.config.json: missing or invalid JSON");
  } else {
    const parsed = festivalConfigSchema.safeParse(rawConfig);
    if (parsed.success) config = parsed.data;
    else errors.push(...parsed.error.issues.map((i) => `package.config.json: ${i.path.join(".")}: ${i.message}`));
  }

  const loadDays = (tier: "essentials" | "signature"): FestivalContentDay[] => {
    const raw = readJson<unknown>(path.join(dir, `${tier}.itinerary.json`), substitute);
    if (raw === null) {
      errors.push(`${tier}.itinerary.json: missing or invalid JSON`);
      return [];
    }
    const parsed = festivalItinerarySchema.safeParse(raw);
    if (parsed.success) return parsed.data;
    errors.push(...parsed.error.issues.map((i) => `${tier}.itinerary.json: ${i.path.join(".")}: ${i.message}`));
    return [];
  };

  const rawFull = readJson<unknown>(path.join(dir, "full-experience.json"), substitute);
  let fullExperience: FestivalInspirationLink[] = [];
  if (rawFull !== null) {
    const parsed = festivalInspirationSchema.safeParse(rawFull);
    if (parsed.success) fullExperience = parsed.data;
    else errors.push(...parsed.error.issues.map((i) => `full-experience.json: ${i.path.join(".")}: ${i.message}`));
  } else {
    errors.push("full-experience.json: missing or invalid JSON");
  }

  return {
    slug,
    source,
    folder: `${FESTIVAL_CONTENT_REPO_DIR}/${folderName}`,
    config,
    essentials: loadDays("essentials"),
    signature: loadDays("signature"),
    fullExperience,
    errors,
  };
}

/**
 * Parsed festival content for a slug.
 *
 * Resolution order:
 *  1. `content/festival-packages/<slug>/` when a folder of that name exists;
 *  2. otherwise a folder whose `package.config.json` declares that event slug;
 *  3. otherwise the parsed `_template` (`source: "template"`).
 *
 * Returns `null` when running outside Node or when neither a folder nor the
 * template exists.
 */
export function getFestivalContent(slug: string): FestivalContent | null {
  if (!isNodeRuntime() || !slug) return null;
  if (cache.has(slug)) return cache.get(slug) ?? null;

  let content: FestivalContent | null = null;
  try {
    const direct = path.join(FESTIVAL_CONTENT_ROOT, slug);
    if (fs.existsSync(direct) && fs.statSync(direct).isDirectory()) {
      content = loadFolder(slug, "bespoke", slug);
    } else {
      const mapped = getEventSlugIndex()[slug];
      if (mapped) {
        content = loadFolder(mapped, "bespoke", slug);
      } else {
        const templateDir = path.join(FESTIVAL_CONTENT_ROOT, FESTIVAL_CONTENT_TEMPLATE_SLUG);
        if (fs.existsSync(templateDir)) {
          content = loadFolder(FESTIVAL_CONTENT_TEMPLATE_SLUG, "template", slug);
        }
      }
    }
  } catch {
    content = null;
  }

  cache.set(slug, content);
  return content;
}
