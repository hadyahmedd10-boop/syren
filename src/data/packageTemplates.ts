/**
 * Package templates.
 *
 * The travel packages are defined once here and generated for every upcoming
 * event in `src/data/events.ts`, so a newly added event gets its packages with
 * no extra work.
 *
 * Three tiers exist:
 *  - Essentials: hotel with breakfast, private airport transfers with meet and
 *    greet, private concert transfers, late-model cars and a 24/7 concierge.
 *  - Signature: everything in Essentials plus a guided Pyramids day and a
 *    Khan el-Khalili evening. Rendered only for "giza" events.
 *  - The Full Experience: a bespoke, multi-destination journey with no fixed
 *    nights. Always enquire.
 *
 * Per-event overrides live in `src/data/festivalPackages.ts` and are merged over
 * these defaults. Nothing is invented: hotel names, prices and deposits stay
 * empty unless the owner has filled them in.
 */

import type { Event } from "./events";
import { isEventUpcoming } from "@/lib/eventUtils";

export interface StayWindow {
  checkIn: string; // ISO date
  checkOut: string; // ISO date
  nights: number;
  showDate: string; // ISO date
  /** True when the window is a suggestion derived from the event dates, not a contracted stay. */
  flexible?: boolean;
}

export interface PackageInclusion {
  text: string;
  confirmed: boolean;
}

export interface HotelOption {
  name: string;
  confirmed: boolean;
}

export type PackageStatus = "enquire" | "available" | "sold-out" | "ended";
export type PackageTier = "essentials" | "signature" | "full";

/**
 * Region of the event, used to decide which tier and itinerary apply.
 * "giza" covers Giza and Cairo (the Pyramids day holds); everything else is "other".
 */
export type PackageRegion = "giza" | "other";

export function getEventRegion(event: Pick<Event, "city"> & { region?: PackageRegion }): PackageRegion {
  if (event.region) return event.region;
  const city = (event.city ?? "").toLowerCase();
  return city.includes("giza") || city.includes("cairo") ? "giza" : "other";
}

/**
 * One photo attached to an itinerary day. `path` is the repository-relative
 * path (used by the admin to delete/replace the file), `url` is the public URL
 * rendered on the site. Ordering is the array order.
 */
export interface ItineraryImage {
  url: string;
  path: string;
  alt?: string;
}

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
  badge?: "Included" | "Optional";
  /** Admin-managed day photos, in display order. */
  images?: ItineraryImage[];
}

export interface FestivalPackage {
  id: string;
  eventSlug: string;
  name: string;
  tier: PackageTier;
  region: PackageRegion;
  stayWindows: StayWindow[];
  includes: PackageInclusion[];
  excludes: string[];
  hotelOptions: HotelOption[];
  priceFrom: number | null;
  currency: "USD";
  priceNote: string;
  deposit: string | null;
  status: PackageStatus;
  ctaLabel: string;
  /** One-line tier intro shown above the itinerary. */
  intro: string;
  /** Day-by-day itinerary for this tier and region. */
  itinerary: ItineraryDay[];
  /** Nights included at the tier's default length. */
  nights: number;
  /** Human label, e.g. "4 days, 3 nights". */
  lengthLabel: string;
}

/** Per-tier override for one event. Only these fields may be overridden. */
export interface TierOverride {
  name?: string;
  stayWindows?: StayWindow[];
  hotelOptions?: HotelOption[];
  priceFrom?: number | null;
  deposit?: string | null;
  status?: PackageStatus;
  extraIncludes?: PackageInclusion[];
}

export type EventPackageOverride = Partial<Record<PackageTier, TierOverride>> & {
  /** Force-render the Signature tier for a non-giza event (explicit owner choice). */
  signatureTour?: boolean;
};

/**
 * Festival tickets are sold by the organisers, not by Syren, and are never part
 * of the package price. This is shown as its own row on every package.
 */
export const FESTIVAL_TICKETS_COPY =
  "Festival tickets are an add-on. We can secure them with your package, subject to the tier available at the time you book.";

export const FESTIVAL_TICKETS_CTA = "Ask about tickets";

export function ticketsWhatsappMessage(packageName: string): string {
  return `Hi Syren! I'm interested in the ${packageName} package. Tickets: yes please`;
}

/** Shared exclusions. Tickets are excluded because they sit outside the package price. */
export const PACKAGE_EXCLUDES: string[] = [
  "Festival tickets (add-on — see the tickets note)",
  "Optional city exploration",
  "Lunch and all meals other than breakfast",
  "International flights",
  "Visa",
  "Personal expenses",
  "Gratuities",
  "Travel insurance",
];

/** Notes shown on every package page. */
export const PACKAGE_NOTES: string[] = [
  "Extending your stay is available. Ask us for a quote.",
  "Hotel details and prices are shared when you enquire.",
];

/** Gold-bordered customise note, shown under the itinerary above the FAQ. */
export const CUSTOMISE_NOTE =
  "We can always customise your experience based on your preferred dates, budget and preferences.";
export const CUSTOMISE_CTA = "Customise my trip on WhatsApp";

export function customiseWhatsappMessage(): string {
  return "Hi Syren! I'd like to customise my trip. Notes: ";
}

/** Line shown on "other" region packages in place of the Pyramids/Khan days. */
export const PACKAGE_OPTIONAL_EXPERIENCES_LINE = "Optional experiences available on request.";

/* ------------------------------------------------------------------ */
/* The Full Experience                                                 */
/* ------------------------------------------------------------------ */

/**
 * The Full Experience is a bespoke tier with no fixed nights. Its content is
 * curated copy (no prices, no hotel names) and it always renders as "enquire".
 */
export const FULL_EXPERIENCE = {
  id: "full",
  name: "Egypt, the full experience",
  tagline: "The show is the beginning. Egypt is the rest.",
  body: "A journey curated around you. Tell us your dates, budget and interests and we'll design the trip you want: the show, plus Cairo and Giza, Luxor and Aswan by Nile cruise, the Red Sea and more. Everything handled by our team in Egypt.",
  chips: ["Cairo and Giza", "Luxor and Aswan by Nile cruise", "Red Sea", "and more"],
  steps: ["Tell us what you want", "We design your proposal", "We handle everything"],
  cta: "Design my Full Experience",
  journeysHeading: "Journeys for inspiration",
} as const;

/** Budget levels offered on the Full Experience step of the enquiry sheet. */
export const BUDGET_LEVELS = ["Comfort", "Premium", "Luxury", "Let's talk"] as const;

/* ------------------------------------------------------------------ */
/* Nights                                                              */
/* ------------------------------------------------------------------ */

/**
 * Default nights for the fixed tiers. Used for the suggested stay window of any
 * event that has no confirmed override. Each package's own length is derived
 * from its stay window (see `buildPackage`), so an event published with six
 * nights reads "7 days, 6 nights" and one with three reads "4 days, 3 nights".
 *
 * On the default rule, arrival is the first show date minus two days and
 * departure is the show date plus (PACKAGE_NIGHTS - 2).
 */
export const PACKAGE_NIGHTS: number = 3;

/** Departure offset from the (last) show date, on the default rule. */
function departureOffset(): number {
  return PACKAGE_NIGHTS - 2;
}

export function tierNights(tier: PackageTier): number {
  return tier === "full" ? 0 : PACKAGE_NIGHTS;
}

export function tierLengthLabel(tier: PackageTier): string {
  if (tier === "full") return "Your dates, your length";
  return `${PACKAGE_NIGHTS + 1} days, ${PACKAGE_NIGHTS} nights`;
}

/** Which tiers render for a region (Signature is giza-only unless overridden). */
export function tiersForRegion(region: PackageRegion, signatureTour = false): PackageTier[] {
  const tiers: PackageTier[] = ["essentials"];
  if (region === "giza" || signatureTour) tiers.push("signature");
  tiers.push("full");
  return tiers;
}

/** Tier intro, region aware. */
export function tierIntro(tier: PackageTier, _region: PackageRegion): string {
  if (tier === "signature") {
    return "Everything in Essentials, plus a guided day at the Pyramids of Giza and the Sphinx with a licensed Egyptologist — entrance tickets and a private round-trip transfer included — and a Khan el-Khalili evening with a private transfer.";
  }
  if (tier === "full") return FULL_EXPERIENCE.tagline;
  return "Everything you need for {event}, handled. A comfortable 3-4 star hotel with breakfast, private airport transfers with meet and greet, private concert transfers, and our team a message away.";
}

const ESSENTIALS_INCLUDES: PackageInclusion[] = [
  { text: "Hotel stay with breakfast (3-4 star, matched to your preference)", confirmed: true },
  { text: "Private airport transfers with meet and greet (arrival and departure)", confirmed: true },
  { text: "Private concert transfers (hotel to venue and back on show night)", confirmed: true },
  { text: "Late-model, air-conditioned cars", confirmed: true },
  { text: "24/7 Syren WhatsApp concierge", confirmed: true },
];

const SIGNATURE_EXTRA_INCLUDES: PackageInclusion[] = [
  {
    text: "A day tour to the Pyramids of Giza and the Sphinx with a licensed Egyptologist, entrance tickets and a private round-trip transfer",
    confirmed: true,
  },
  {
    // Addendum: private transfer included; coffee stop and guide are not.
    text: "Khan el-Khalili night with a private transfer (coffee stop and guide not included)",
    confirmed: true,
  },
];

/**
 * Included list for a tier, region aware. Unconfirmed items are kept with
 * `confirmed: false` and hidden everywhere until the owner confirms them.
 */
export function tierIncludes(tier: PackageTier, _region: PackageRegion): PackageInclusion[] {
  if (tier === "full") return [];
  const items = [...ESSENTIALS_INCLUDES];
  if (tier === "signature") items.push(...SIGNATURE_EXTRA_INCLUDES);
  return items;
}

export const TIER_TEMPLATES: Record<
  PackageTier,
  { label: string; tagline: string; points: string[] }
> = {
  essentials: {
    label: "Essentials",
    tagline:
      "Here for the party. We arrange the hotel and every private transfer, so you just show up and dance.",
    points: [
      "Hotel stay with breakfast",
      "Private airport pickups and drop-offs",
      "Private transfers to and from the show",
    ],
  },
  signature: {
    label: "Signature",
    tagline:
      "The party, plus Cairo. Everything in Essentials, with the Pyramids, the Sphinx and old Cairo alongside.",
    points: [
      "Everything in Essentials",
      "Guided Pyramids and Sphinx day",
      "Khan el-Khalili night with a private transfer",
    ],
  },
  full: {
    label: "Egypt, the full experience",
    tagline: FULL_EXPERIENCE.tagline,
    points: [],
  },
};

export const TIER_ORDER: PackageTier[] = ["essentials", "signature", "full"];

/* ------------------------------------------------------------------ */
/* Comparison table                                                    */
/* ------------------------------------------------------------------ */

export interface PackageComparisonRow {
  label: string;
  essentials: string;
  signature: string;
  full: string;
}

const YES = "Yes";
const NO = "No";
const OPTIONAL = "Optional";

/**
 * Comparison rows. Signature and Full Experience columns are always present;
 * the table decides which columns to render for the region.
 */
export function packageComparison(
  _region: PackageRegion,
  nightsLabel = `${PACKAGE_NIGHTS} nights`
): PackageComparisonRow[] {
  return [
    {
      label: "Nights",
      essentials: nightsLabel,
      signature: nightsLabel,
      full: "Your choice",
    },
    { label: "Hotel stay with breakfast", essentials: YES, signature: YES, full: YES },
    { label: "Airport transfers with meet and greet", essentials: YES, signature: YES, full: YES },
    { label: "Concert transfers", essentials: YES, signature: YES, full: YES },
    {
      label: "Pyramids and Sphinx with a licensed Egyptologist, tickets and round-trip transfer",
      essentials: NO,
      signature: YES,
      full: OPTIONAL,
    },
    { label: "Optional tour add-ons", essentials: YES, signature: YES, full: YES },
    {
      label: "Several destinations such as a Nile cruise and the Red Sea",
      essentials: NO,
      signature: NO,
      full: YES,
    },
    { label: "Designed around your budget and preferences", essentials: NO, signature: NO, full: YES },
  ];
}

/* ------------------------------------------------------------------ */
/* Itinerary                                                           */
/* ------------------------------------------------------------------ */

const ITINERARY_COPY = {
  arrivalTitle: "Touchdown in Egypt",
  arrivalBody:
    "We meet you at the airport when you land and take you by private transfer straight to your hotel, so you can rest and settle in. Feeling energetic? Cairo, the city that never sleeps, is right outside your door — ask us for ideas and we'll point you to the best of it. (Optional city exploration, not included.)",
  cairoDayTitle: "Your day in Cairo",
  cairoDayBody:
    "A day at your own pace. Ask us to add any optional experience — the Grand Egyptian Museum, Old Cairo, Khan el-Khalili, Saqqara and more. (Optional experiences are not included.)",
  pyramidsTitle: "The Pyramids of Giza and the Sphinx",
  pyramidsBody:
    "A guided day at the Pyramids of Giza and the Sphinx, the last surviving wonder of the ancient world, with a licensed Egyptologist. Entrance tickets and a private round-trip transfer are included. Optional lunch with a Pyramids view is available and not included. In the evening, Khan el-Khalili by night with a private transfer — coffee stop and guide are not included.",
  showBody:
    "The night you came for. Enjoy a slow morning and breakfast, then head to {event} at {venue}. Your private transfer takes you to the show and brings you back to your hotel. Tickets can be added to your package, subject to the tier available at the time you book.",
  restTitle: "Rest and recover",
  restBody: "Sleep in and take it easy after the show. Recover, enjoy the hotel or add an optional experience.",
  departureBody:
    "Breakfast, check-out, then a private transfer to the airport for your flight home. Extending your stay is available. Ask us for a quote.",
};

/**
 * Build the day-by-day itinerary for a tier, filling {event} and {venue}.
 * The Full Experience has no fixed itinerary (returns an empty array).
 */
export function buildItinerary(
  tier: PackageTier,
  _region: PackageRegion,
  ctx: { event: string; venue: string; window?: StayWindow; showNights?: number }
): ItineraryDay[] {
  if (tier === "full") return [];

  const fill = (value: string) =>
    value.replace(/\{event\}/g, ctx.event).replace(/\{venue\}/g, ctx.venue);

  // One itinerary row per night in the tier's own stay window, with one row per
  // show night in the middle. Signature places its guided Pyramids day on the
  // first non-show day so the sequence stays sensible at any length.
  const nights = ctx.window?.nights ?? PACKAGE_NIGHTS;
  const showNights = Math.max(1, ctx.showNights ?? 1);
  const gapBefore = ctx.window
    ? Math.max(1, nightsBetween(ctx.window.checkIn, ctx.window.showDate))
    : 2;
  const exploreBefore = Math.max(0, gapBefore - 1);
  const restAfter = Math.max(0, nights - gapBefore - showNights);

  const days: Omit<ItineraryDay, "day">[] = [
    { title: ITINERARY_COPY.arrivalTitle, description: ITINERARY_COPY.arrivalBody },
  ];

  let pyramidsPending = tier === "signature";
  const pushOrPyramids = (fallback: Omit<ItineraryDay, "day">) => {
    if (pyramidsPending) {
      days.push({
        title: ITINERARY_COPY.pyramidsTitle,
        description: ITINERARY_COPY.pyramidsBody,
        badge: "Included",
      });
      pyramidsPending = false;
    } else {
      days.push(fallback);
    }
  };

  for (let i = 0; i < exploreBefore; i += 1) {
    pushOrPyramids({ title: ITINERARY_COPY.cairoDayTitle, description: ITINERARY_COPY.cairoDayBody });
  }

  for (let i = 0; i < showNights; i += 1) {
    days.push({
      title:
        showNights > 1
          ? `Show night ${i + 1} of ${showNights}: ${ctx.event}`
          : `Show day: ${ctx.event}`,
      description: fill(ITINERARY_COPY.showBody),
    });
  }

  for (let i = 0; i < restAfter; i += 1) {
    pushOrPyramids({ title: ITINERARY_COPY.restTitle, description: ITINERARY_COPY.restBody });
  }

  if (pyramidsPending) {
    days.push({
      title: ITINERARY_COPY.pyramidsTitle,
      description: ITINERARY_COPY.pyramidsBody,
      badge: "Included",
    });
  }

  days.push({ title: "Departure", description: ITINERARY_COPY.departureBody });

  return days.map((day, index) => ({ day: index + 1, ...day }));
}

/* ------------------------------------------------------------------ */
/* FAQs                                                                */
/* ------------------------------------------------------------------ */

export interface PackageFaq {
  question: string;
  answer: string;
}

/** FAQs shown on every package surface. Signature/Pyramids items are giza-only. */
export function packageFaqs(region: PackageRegion): PackageFaq[] {
  const faqs: PackageFaq[] = [];

  if (region === "giza") {
    faqs.push({
      question: "What is the difference between Essentials and Signature?",
      answer:
        "Essentials covers your hotel with breakfast, private airport transfers with meet and greet, private concert transfers and a 24/7 WhatsApp concierge. Signature adds a guided day at the Pyramids of Giza and the Sphinx with a licensed Egyptologist — entrance tickets and a private round-trip transfer included — and a Khan el-Khalili evening with a private transfer.",
    });
  }

  faqs.push({
    question: "What is Egypt, the full experience?",
    answer: FULL_EXPERIENCE.body,
  });

  if (region === "giza") {
    faqs.push({
      question: "Is the Pyramids visit included?",
      answer:
        "Yes, in the Signature package, with a licensed Egyptologist, entrance tickets and a private round-trip transfer. It is not part of Essentials. Optional lunch with a Pyramids view is available and not included.",
    });
  }

  faqs.push({
    question: "Can I add tours?",
    answer:
      "Yes. Optional add-ons such as the Grand Egyptian Museum, Old Cairo by night, Saqqara and Dahshur and a Nile dinner cruise can be added and quoted with your package.",
  });

  faqs.push({
    question: "Are tickets included?",
    answer: FESTIVAL_TICKETS_COPY,
  });

  faqs.push({
    question: "How do I book?",
    answer:
      "Send us your details and we'll message you on WhatsApp to confirm availability, inclusions and a written quote. Nothing is charged until you approve.",
  });

  faqs.push({
    question: "Which hotel will I stay in?",
    answer:
      "A 3-4 star hotel matched to your preference. Hotel details and prices are shared when you enquire.",
  });

  faqs.push({
    question: "Can I extend my stay?",
    answer: "Yes. Extending your stay is available. Ask us for a quote.",
  });

  return faqs;
}

/* ------------------------------------------------------------------ */
/* Stay windows                                                        */
/* ------------------------------------------------------------------ */

/** Short, title-safe event name (drops taglines after a dash or pipe). */
export function shortEventName(title: string): string {
  return title
    .split(/\s*[|—–]\s*/)[0]
    .split(/\s+-\s+/)[0]
    .replace(/\s+/g, " ")
    .trim();
}

const MONTH_INDEX: Record<string, number> = {
  january: 0,
  february: 1,
  march: 2,
  april: 3,
  may: 4,
  june: 5,
  july: 6,
  august: 7,
  september: 8,
  october: 9,
  november: 10,
  december: 11,
};

const WEEKDAY_PREFIX = /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)[a-z]*,?\s+/i;

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function toIso(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad(monthIndex + 1)}-${pad(day)}`;
}

export function addDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function nightsBetween(startIso: string, endIso: string): number {
  const [y1, m1, d1] = startIso.split("-").map(Number);
  const [y2, m2, d2] = endIso.split("-").map(Number);
  const start = Date.UTC(y1, m1 - 1, d1);
  const end = Date.UTC(y2, m2 - 1, d2);
  return Math.round((end - start) / 86_400_000);
}

/**
 * Derive an ISO end date from the published `displayDate`, but only when the
 * text is unambiguous:
 *  - "April 2, 2027"                         → single date
 *  - "May 21–23, 2027"                       → same-month range
 *  - "December 29, 2026 – January 2, 2027"   → cross-month range
 * Anything else (month ranges such as "April–June, 2026", multi-night listings
 * such as "March 19 & 26, 2027") returns null so no stay suggestion is invented.
 */
export function deriveEventEndIso(event: Event): string | null {
  const startIso = event.date;
  const display = event.displayDate?.replace(WEEKDAY_PREFIX, "").trim();
  if (!display) return startIso;

  const sameMonth = display.match(/^([A-Za-z]+)\s+(\d{1,2})\s*[–-]\s*(\d{1,2}),\s*(\d{4})$/);
  if (sameMonth) {
    const month = MONTH_INDEX[sameMonth[1].toLowerCase()];
    if (month === undefined) return null;
    return toIso(Number(sameMonth[4]), month, Number(sameMonth[3]));
  }

  const crossMonth = display.match(
    /^([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})\s*[–-]\s*([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})$/
  );
  if (crossMonth) {
    const month = MONTH_INDEX[crossMonth[4].toLowerCase()];
    if (month === undefined) return null;
    return toIso(Number(crossMonth[6]), month, Number(crossMonth[5]));
  }

  const single = display.match(/^([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})$/);
  if (single) {
    const month = MONTH_INDEX[single[1].toLowerCase()];
    if (month === undefined) return null;
    return toIso(Number(single[3]), month, Number(single[2]));
  }

  return null;
}

/**
 * Number of show nights for an event. Derived from `displayDate` when it is an
 * unambiguous range (e.g. "May 21–24, 2027" → 4, "November 5–6, 2027" → 2).
 * Falls back to 1 for a single date or a multi-night listing such as
 * "March 19 & 26, 2027", where guests choose one night.
 */
export function deriveShowNights(event: Event): number {
  const endIso = deriveEventEndIso(event);
  if (!endIso) return 1;
  return Math.max(1, nightsBetween(event.date, endIso) + 1);
}

/**
 * Suggested stay (flexible): arrival two days before the first date, departure
 * per the shared PACKAGE_NIGHTS rule. Returns null when no confident end date
 * can be derived.
 */
export function suggestedStayWindow(event: Event): StayWindow | null {
  const endIso = deriveEventEndIso(event);
  if (!endIso) return null;

  const checkIn = addDays(event.date, -2);
  const checkOut = addDays(endIso, departureOffset());
  return {
    checkIn,
    checkOut,
    nights: nightsBetween(checkIn, checkOut),
    showDate: event.date,
    flexible: true,
  };
}

/**
 * Per-tier stay window derived from the show date:
 *  - arrival = first show date − 2 days
 *  - departure = last show date + (PACKAGE_NIGHTS − 2)
 * Both fixed tiers share PACKAGE_NIGHTS.
 */
export function suggestedTierWindow(event: Event, _tier: PackageTier): StayWindow {
  const start = event.date;
  const end = deriveEventEndIso(event) ?? event.date;
  const checkIn = addDays(start, -2);
  const checkOut = addDays(end, departureOffset());
  return {
    checkIn,
    checkOut,
    nights: nightsBetween(checkIn, checkOut),
    showDate: start,
    flexible: true,
  };
}

function buildPackage(event: Event, tier: PackageTier, override?: TierOverride): FestivalPackage {
  const eventLabel = shortEventName(event.title);
  const region = getEventRegion(event);
  const isFull = tier === "full";

  const stayWindows = isFull
    ? []
    : override?.stayWindows !== undefined
      ? override.stayWindows
      : [suggestedTierWindow(event, tier)];

  // Length is read from the tier's own stay window, so a six-night Zamna trip
  // and a four-night Starlight trip each carry the correct label.
  const nights = isFull ? 0 : stayWindows[0]?.nights ?? PACKAGE_NIGHTS;
  const lengthLabel = isFull ? "Your dates, your length" : `${nights + 1} days, ${nights} nights`;

  return {
    id: `${event.slug}-${tier}`,
    eventSlug: event.slug,
    name: isFull ? FULL_EXPERIENCE.name : override?.name ?? `${eventLabel} ${TIER_TEMPLATES[tier].label}`,
    tier,
    region,
    stayWindows,
    includes: isFull ? [] : [...tierIncludes(tier, region), ...(override?.extraIncludes ?? [])],
    excludes: PACKAGE_EXCLUDES,
    hotelOptions: override?.hotelOptions ?? [],
    priceFrom: override?.priceFrom ?? null,
    currency: "USD",
    priceNote: "Price on request",
    deposit: override?.deposit ?? null,
    status: isFull ? "enquire" : override?.status ?? "enquire",
    ctaLabel: "Start planning my trip",
    intro: isFull ? FULL_EXPERIENCE.tagline : tierIntro(tier, region).replace(/\{event\}/g, eventLabel),
    itinerary: isFull
      ? []
      : buildItinerary(tier, region, {
          event: eventLabel,
          venue: event.location,
          window: stayWindows[0],
          showNights: deriveShowNights(event),
        }),
    nights,
    lengthLabel,
  };
}

/**
 * Generate the packages for every upcoming event that is not excluded.
 * Signature renders for "giza" events (or an explicit signatureTour override);
 * The Full Experience renders for every event.
 */
export function createPackages(
  events: Event[],
  overrides: Record<string, EventPackageOverride> = {}
): FestivalPackage[] {
  return events
    .filter(isEventUpcoming)
    .filter((event) => !event.excludeFromPackages)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .flatMap((event) => {
      const override = overrides[event.slug] ?? {};
      return tiersForRegion(getEventRegion(event), override.signatureTour).map((tier) =>
        buildPackage(event, tier, override[tier])
      );
    });
}
