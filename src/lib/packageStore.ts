/**
 * Itinerary override store.
 *
 * The published packages are generated from templates at build time. The admin
 * workflow layers *overrides* on top of them: package-level copy, a customised
 * itinerary and per-day photos. Overrides live in
 * `src/data/itineraryOverrides.json` and are committed to the repository, so the
 * public site renders the merged result on the next deploy while the original
 * generated packages stay untouched.
 *
 * This module is server-only: it is used by the shared package sections and by
 * the admin API routes.
 */

import overridesData from "@/data/itineraryOverrides.json";
import {
  PACKAGE_EXCLUDES,
  TIER_TEMPLATES,
  festivalPackages,
  getEventRegion,
  shortEventName,
  tierIncludes,
  type FestivalPackage,
  type ItineraryDay,
  type ItineraryImage,
  type PackageRegion,
  type PackageStatus,
  type PackageTier,
} from "@/data/festivalPackages";
import { events } from "@/data/events";
import {
  getFestivalContent,
  type FestivalContent,
  type FestivalContentDay,
} from "@/lib/festivalContent";

/** Repository location of the override file and of uploaded photos. */
export const OVERRIDES_FILE_PATH = "src/data/itineraryOverrides.json";
export const IMAGES_REPO_DIR = "public/images/festival-packages";
export const IMAGES_PUBLIC_PREFIX = "/images/festival-packages";

/** One photo stored against an itinerary day. */
export type StoredImage = ItineraryImage;

export interface StoredDay {
  day: number;
  title: string;
  description: string;
  badge?: "Included" | "Optional" | "";
  items?: string[];
  images?: StoredImage[];
}

export interface StoredPackage {
  kind: "override" | "custom";
  eventSlug: string;
  name?: string;
  intro?: string;
  status?: PackageStatus;
  priceFrom?: number | null;
  deposit?: string | null;
  nights?: number;
  tier?: PackageTier;
  itinerary?: StoredDay[];
  /** Owner confirmation that the day-by-day plan is final (§H.4). */
  verified?: boolean;
  updatedAt?: string;
}

export interface OverridesFile {
  packages: Record<string, StoredPackage>;
}

const STATIC_OVERRIDES = (overridesData as OverridesFile) ?? { packages: {} };

/** Defensive normalisation for files read back from the repository. */
export function normalizeOverrides(input: unknown): OverridesFile {
  const value = input as OverridesFile | null;
  if (!value || typeof value !== "object" || !value.packages || typeof value.packages !== "object") {
    return { packages: {} };
  }
  return { packages: value.packages };
}

function toItineraryDay(day: StoredDay): ItineraryDay {
  const images = Array.isArray(day.images)
    ? day.images.filter((image) => image && typeof image.url === "string")
    : [];
  return {
    day: day.day,
    title: day.title,
    description: day.description,
    badge: day.badge === "Included" || day.badge === "Optional" ? day.badge : undefined,
    items: Array.isArray(day.items) && day.items.length > 0 ? day.items : undefined,
    images: images.length > 0 ? images : undefined,
  };
}

function lengthLabel(nights: number): string {
  return nights > 0 ? `${nights + 1} days, ${nights} nights` : "Your dates, your length";
}

/** Apply package-level overrides on top of a generated package. */
function applyOverride(pkg: FestivalPackage, override: StoredPackage): FestivalPackage {
  const next: FestivalPackage = { ...pkg };
  if (override.name) next.name = override.name;
  if (typeof override.intro === "string") next.intro = override.intro;
  if (override.status) next.status = override.status;
  if (override.priceFrom !== undefined) next.priceFrom = override.priceFrom;
  if (override.deposit !== undefined) next.deposit = override.deposit;
  if (typeof override.nights === "number" && override.nights >= 0) {
    next.nights = override.nights;
    next.lengthLabel = lengthLabel(override.nights);
  }
  if (Array.isArray(override.itinerary) && override.itinerary.length > 0) {
    next.itinerary = override.itinerary.map(toItineraryDay);
  }
  if (typeof override.verified === "boolean") {
    next.itineraryVerified = override.verified;
  }
  return next;
}

/** Build a brand-new package that exists only in the override file. */
function buildCustomPackage(id: string, override: StoredPackage): FestivalPackage {
  const event = events.find((item) => item.slug === override.eventSlug);
  const region: PackageRegion = event ? getEventRegion(event) : "other";
  const tier: PackageTier = override.tier ?? "essentials";
  const nights = typeof override.nights === "number" ? override.nights : 0;
  const fallbackName = event ? `${shortEventName(event.title)} ${TIER_TEMPLATES[tier].label}` : "Custom package";

  return {
    id,
    eventSlug: override.eventSlug,
    name: override.name?.trim() || fallbackName,
    tier,
    region,
    stayWindows: [],
    includes: tierIncludes(tier, region),
    excludes: PACKAGE_EXCLUDES,
    hotelOptions: [],
    priceFrom: override.priceFrom ?? null,
    priceBasisConfirmed: false,
    currency: "USD",
    priceNote: "Price on request",
    deposit: override.deposit ?? null,
    status: override.status ?? "enquire",
    ctaLabel: "Start planning my trip",
    intro: override.intro ?? "",
    itinerary: (override.itinerary ?? []).map(toItineraryDay),
    itineraryVerified: false,
    nights,
    lengthLabel: lengthLabel(nights),
  };
}

/** Layer overrides over the generated packages, preserving their order. */
export function mergeOverrides(
  base: FestivalPackage[],
  overrides: OverridesFile
): FestivalPackage[] {
  const known = new Set(base.map((pkg) => pkg.id));
  const merged = base.map((pkg) => {
    const override = overrides.packages[pkg.id];
    return override && override.kind === "override" ? applyOverride(pkg, override) : pkg;
  });

  for (const [id, override] of Object.entries(overrides.packages)) {
    if (override.kind === "custom" && !known.has(id)) {
      merged.push(buildCustomPackage(id, override));
    }
  }

  return merged;
}

/** All packages as rendered on the public site (generated + overrides). */
export function getAllMergedPackages(): FestivalPackage[] {
  return mergeOverrides(festivalPackages, STATIC_OVERRIDES);
}

/** Ensure each bullet ends with sentence punctuation, without inventing words. */
function ensurePunctuated(value: string): string {
  const trimmed = value.trim();
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

/** Map a content-folder day onto the itinerary shape the site renders. */
function contentDayToItineraryDay(day: FestivalContentDay): ItineraryDay {
  const details = Array.isArray(day.details) ? day.details.filter((item) => item.trim()) : [];
  return {
    day: day.order,
    title: day.title,
    description: day.summary,
    badge: day.optional ? "Optional" : day.included ? "Included" : undefined,
    items: details.length > 0 ? details.map(ensurePunctuated) : undefined,
  };
}

/** The content itinerary for a tier, or null when the tier has none (e.g. "full"). */
function contentItineraryForTier(content: FestivalContent, tier: PackageTier): ItineraryDay[] | null {
  const days = tier === "essentials" ? content.essentials : tier === "signature" ? content.signature : [];
  return days.length > 0 ? days.map(contentDayToItineraryDay) : null;
}

/**
 * Layer a bespoke itinerary from `content/festival-packages/<slug>/` over the
 * generated packages. Events without a content folder (or with only the
 * `_template` fallback) keep the generated template itineraries, so a newly
 * added event always publishes with packages and an itinerary.
 */
function applyFestivalContent(base: FestivalPackage[], eventSlug: string): FestivalPackage[] {
  if (base.length === 0) return base;
  let content: FestivalContent | null = null;
  try {
    content = getFestivalContent(eventSlug);
  } catch {
    content = null;
  }
  if (!content || content.source !== "bespoke") return base;
  return base.map((pkg) => {
    const itinerary = contentItineraryForTier(content, pkg.tier);
    return itinerary ? { ...pkg, itinerary } : pkg;
  });
}

export function getMergedPackagesByEventSlug(eventSlug: string): FestivalPackage[] {
  const base = getAllMergedPackages().filter((pkg) => pkg.eventSlug === eventSlug);
  return applyFestivalContent(base, eventSlug);
}
