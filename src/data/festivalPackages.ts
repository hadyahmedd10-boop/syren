/**
 * Per-event package overrides.
 *
 * The packages themselves are generated from `src/data/packageTemplates.ts` for
 * every upcoming event, so adding an event to `src/data/events.ts` is enough to
 * publish both tiers. This file only holds the details the owner has confirmed
 * for a specific event: stay windows, hotel options, price, deposit, status and
 * extra inclusions.
 */

import { events } from "./events";
import { experiences } from "./experiences";
import {
  createPackages,
  type EventPackageOverride,
  type FestivalPackage,
} from "./packageTemplates";

export type {
  FestivalPackage,
  HotelOption,
  ItineraryDay,
  ItineraryImage,
  ComparisonCell,
  PackageComparisonGroup,
  PackageComparisonRow,
  PackageFaq,
  PackageInclusion,
  PackageRegion,
  PackageStatus,
  PackageTier,
  StayWindow,
  TierOverride,
  EventPackageOverride,
} from "./packageTemplates";

export {
  BUDGET_LEVELS,
  CUSTOMISE_CTA,
  CUSTOMISE_NOTE,
  FULL_EXPERIENCE,
  PACKAGE_EXCLUDES,
  PACKAGE_NIGHTS,
  PACKAGE_NOTES,
  PACKAGE_NOT_INCLUDED,
  PACKAGE_OPTIONAL_EXPERIENCES_LINE,
  PRICE_CONFIRMED_LINE,
  TIER_ORDER,
  TIER_TEMPLATES,
  buildItinerary,
  customiseWhatsappMessage,
  deriveEventEndIso,
  getEventRegion,
  packageComparison,
  packageFaqs,
  shortEventName,
  suggestedStayWindow,
  suggestedTierWindow,
  tierIncludes,
  tierIntro,
  tierLengthLabel,
  tierNights,
  tiersForRegion,
} from "./packageTemplates";

/** Confirmed per-event details only. Anything absent keeps the template default. */
export const PACKAGE_OVERRIDES: Record<string, EventPackageOverride> = {
  // ÆDEN MILLENNIUM — Great Pyramids of Giza, 19 & 26 March 2027.
  // Two show dates, so the guest chooses one. Both tiers share PACKAGE_NIGHTS
  // (3 nights): arrival two days before the show, departure the day after.
  // Prices confirmed by the owner (USD 650 / 850). The sharing basis itself is
  // NOT confirmed, so `priceBasisConfirmed` stays false and the card publishes
  // no "2 sharing" / "single supplement" wording.
  "anyma-pyramids": {
    essentials: {
      priceFrom: 650,
      priceBasisConfirmed: false,
      stayWindows: [
        { checkIn: "2027-03-17", checkOut: "2027-03-20", nights: 3, showDate: "2027-03-19" },
        { checkIn: "2027-03-24", checkOut: "2027-03-27", nights: 3, showDate: "2027-03-26" },
      ],
    },
    signature: {
      priceFrom: 850,
      priceBasisConfirmed: false,
      stayWindows: [
        { checkIn: "2027-03-17", checkOut: "2027-03-20", nights: 3, showDate: "2027-03-19" },
        { checkIn: "2027-03-24", checkOut: "2027-03-27", nights: 3, showDate: "2027-03-26" },
      ],
    },
  },

  // Zamna Giza, 10th Anniversary World Tour — owner-confirmed three-night run,
  // 21–23 May 2027, at the Great Pyramids of Giza. Package window: arrival
  // 20 May, departure 26 May (six nights), so guests cover the full run plus
  // time to recover or explore.
  "zamna-giza-10th-anniversary": {
    essentials: {
      priceFrom: 650,
      priceBasisConfirmed: false,
      stayWindows: [
        { checkIn: "2027-05-20", checkOut: "2027-05-26", nights: 6, showDate: "2027-05-21" },
      ],
    },
    signature: {
      priceFrom: 850,
      priceBasisConfirmed: false,
      stayWindows: [
        { checkIn: "2027-05-20", checkOut: "2027-05-26", nights: 6, showDate: "2027-05-21" },
      ],
    },
  },

  // Starlight Festival, Great Pyramids of Giza, 5–6 November 2027. Package
  // window: arrival 4 November, departure 8 November (four nights), covering
  // both show nights and a day to recover or sightsee.
  "starlight-festival-2027": {
    essentials: {
      priceFrom: 650,
      priceBasisConfirmed: false,
      stayWindows: [
        { checkIn: "2027-11-04", checkOut: "2027-11-08", nights: 4, showDate: "2027-11-05" },
      ],
    },
    signature: {
      priceFrom: 850,
      priceBasisConfirmed: false,
      stayWindows: [
        { checkIn: "2027-11-04", checkOut: "2027-11-08", nights: 4, showDate: "2027-11-05" },
      ],
    },
  },

  // Shakira Live Performance — Great Pyramids of Giza, 2 April 2027 (date as
  // shown on Syren's own event card; the poster may read 07 April — see
  // docs/HANDOVER.md). Single show night, three-night package: arrival two days
  // before the show, departure the day after.
  "shakira-live-performance": {
    essentials: {
      priceFrom: 650,
      priceBasisConfirmed: false,
      stayWindows: [
        { checkIn: "2027-03-31", checkOut: "2027-04-03", nights: 3, showDate: "2027-04-02" },
      ],
    },
    signature: {
      priceFrom: 850,
      priceBasisConfirmed: false,
      stayWindows: [
        { checkIn: "2027-03-31", checkOut: "2027-04-03", nights: 3, showDate: "2027-04-02" },
      ],
    },
  },
};

export const festivalPackages: FestivalPackage[] = createPackages(events, PACKAGE_OVERRIDES);

export function getPackagesByEventSlug(eventSlug: string): FestivalPackage[] {
  return festivalPackages.filter((pkg) => pkg.eventSlug === eventSlug);
}

export function getPackageById(id: string): FestivalPackage | undefined {
  return festivalPackages.find((pkg) => pkg.id === id);
}

/** Events that have a hand-written landing page instead of the generic route. */
export const FESTIVAL_LANDING_BY_EVENT_SLUG: Record<string, string> = {
  "anyma-pyramids": "/anyma-egypt-2027",
  "zamna-giza-10th-anniversary": "/zamna-egypt-travel",
  "starlight-festival-2027": "/starlight-festival-egypt",
  "shakira-live-performance": "/shakira-egypt-2027",
};

export function isBespokeLandingSlug(eventSlug: string): boolean {
  return eventSlug in FESTIVAL_LANDING_BY_EVENT_SLUG;
}

/**
 * The single landing-page helper: bespoke page when one exists, otherwise the
 * generated page under /festival-travel-egypt/[slug].
 */
export function getLandingPathForEventSlug(eventSlug: string): string {
  return (
    FESTIVAL_LANDING_BY_EVENT_SLUG[eventSlug] ?? `/festival-travel-egypt/${eventSlug}`
  );
}

export function getLandingPathForPackage(pkg: FestivalPackage): string {
  return getLandingPathForEventSlug(pkg.eventSlug);
}

/**
 * Human label for a package price, honouring the "no invented prices" rule.
 * A published price reads "Starting from USD 650 per person"; a package with no
 * owner-confirmed price reads "Price on request".
 */
export function formatPackagePrice(pkg: FestivalPackage): string {
  if (pkg.priceFrom === null) return "Price on request";
  const amount = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(pkg.priceFrom);
  return `Starting from ${pkg.currency} ${amount} per person`;
}

export { ADDON_LABELS, PACKAGE_ADDONS, type PackageAddOn } from "./packageAddOns";

/**
 * Up to `limit` existing multi-destination / Nile-cruise experiences, for the
 * Full Experience "Journeys for inspiration" block. No prices.
 */
export function getInspirationExperiences(limit = 3): { href: string; label: string }[] {
  const nile = experiences.filter((e) => e.category === "nile-cruises");
  const multi = experiences.filter((e) => (e.destinations?.length ?? 0) > 1);
  const picks = [...nile, ...multi];
  const seen = new Set<string>();
  const out: { href: string; label: string }[] = [];
  for (const experience of picks) {
    if (seen.has(experience.slug)) continue;
    seen.add(experience.slug);
    out.push({ href: `/experiences/${experience.slug}`, label: experience.title });
    if (out.length >= limit) break;
  }
  return out;
}
