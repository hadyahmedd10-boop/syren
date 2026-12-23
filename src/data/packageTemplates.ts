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
import { CONCERT_TICKETS_LINE } from "@/config/claims";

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
  /** Individual, properly punctuated bullet points for the day. */
  items?: string[];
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
  /**
   * True only when the owner has confirmed the basis of `priceFrom` (e.g.
   * whether it is a 2-sharing price and what a single supplement would be).
   * While false the card never publishes "2 sharing" or "single supplement"
   * wording. See docs/HANDOVER.md.
   */
  priceBasisConfirmed: boolean;
  deposit: string | null;
  status: PackageStatus;
  ctaLabel: string;
  /** One-line tier intro shown above the itinerary. */
  intro: string;
  /** Day-by-day itinerary for this tier and region. */
  itinerary: ItineraryDay[];
  /**
   * True only when the owner has confirmed the final written plan with us.
   * While false the itinerary carries the honest "Illustrative itinerary" banner.
   */
  itineraryVerified: boolean;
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
  /** Owner confirmation that the price basis (incl. any 2-sharing basis) is settled. */
  priceBasisConfirmed?: boolean;
  deposit?: string | null;
  status?: PackageStatus;
  extraIncludes?: PackageInclusion[];
}

export type EventPackageOverride = Partial<Record<PackageTier, TierOverride>> & {
  /** Force-render the Signature tier for a non-giza event (explicit owner choice). */
  signatureTour?: boolean;
};

/**
 * Shared exclusions. Tickets are handled through the one shared concert-tickets
 * line, so they are not listed here.
 */
export const PACKAGE_EXCLUDES: string[] = [
  "Optional city exploration",
  "Lunch and all meals other than breakfast",
  "International flights",
  "Visa",
  "Personal expenses",
  "Gratuities",
  "Travel insurance",
];

/** The short, single "Not included" strip shown under the comparison. */
export const PACKAGE_NOT_INCLUDED: string[] = [
  "International flights",
  "Visa",
  "Meals other than breakfast",
  "Personal expenses",
  "Gratuities",
  "Travel insurance",
];

/** Notes shown on every package page. */
export const PACKAGE_NOTES: string[] = [
  "Extending your stay is available. Ask us for a quote.",
  "Hotel details and prices are shared when you enquire.",
];

/**
 * The one line shown beneath every published price (§2 OWNER INPUT). It does
 * not state a sharing basis — the owner has not confirmed that yet.
 */
export const PRICE_CONFIRMED_LINE = "Final price confirmed in writing before payment";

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
    return "Everything in Essentials, plus a guided day at the Pyramids of Giza and the Sphinx with a licensed Egyptologist — entrance tickets and a private round-trip transfer included.";
  }
  if (tier === "full") return FULL_EXPERIENCE.tagline;
  return "Everything you need for {event}, handled. Hotel with breakfast: 3, 4 or 5 star, your choice. Private airport transfers with meet and greet, private concert transfers, and our team a message away.";
}

const ESSENTIALS_INCLUDES: PackageInclusion[] = [
  { text: "Hotel with breakfast: 3, 4 or 5 star, your choice", confirmed: true },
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
      "The party, plus the Pyramids. Everything in Essentials, with a guided day at the Pyramids of Giza and the Sphinx.",
    points: [
      "Everything in Essentials",
      "Guided Pyramids and Sphinx day with a licensed Egyptologist",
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

/**
 * A single comparison cell. "yes" renders a check, "no" a dash, "optional"
 * the word Optional, and any other string is shown as text.
 */
export type ComparisonCell = "yes" | "no" | "optional" | string;

export interface PackageComparisonRow {
  label: string;
  essentials: ComparisonCell;
  signature: ComparisonCell;
  full: ComparisonCell;
}

/** A labelled block of comparison rows (Stay, Getting around, …). */
export interface PackageComparisonGroup {
  group: string;
  rows: PackageComparisonRow[];
}

const YES: ComparisonCell = "yes";
const NO: ComparisonCell = "no";
const OPTIONAL: ComparisonCell = "optional";

/**
 * The grouped "What's included" comparison, shared by every event page. The
 * ticket row carries the one shared concert-tickets line; Signature and Full
 * Experience columns are always present and the table decides what to render.
 */
export function packageComparison(
  _region: PackageRegion,
  nightsLabel = `${PACKAGE_NIGHTS} nights`
): PackageComparisonGroup[] {
  return [
    {
      group: "Stay",
      rows: [
        {
          label: "Hotel with breakfast: 3, 4 or 5 star, your choice",
          essentials: YES,
          signature: YES,
          full: YES,
        },
        { label: "Nights", essentials: nightsLabel, signature: nightsLabel, full: "Your choice" },
      ],
    },
    {
      group: "Getting around",
      rows: [
        {
          label: "Airport meet and greet with private transfers",
          essentials: YES,
          signature: YES,
          full: YES,
        },
        {
          label: "Private concert transfers, hotel to venue and back",
          essentials: YES,
          signature: YES,
          full: YES,
        },
        { label: "Late-model air-conditioned cars", essentials: YES, signature: YES, full: YES },
      ],
    },
    {
      group: "Experiences",
      rows: [
        {
          label:
            "Pyramids and Sphinx day with a licensed Egyptologist, entrance tickets and a private round-trip transfer",
          essentials: NO,
          signature: YES,
          full: OPTIONAL,
        },
        {
          label: "Optional tour add-ons",
          essentials: "Available on request, quoted separately",
          signature: "Available on request, quoted separately",
          full: "Available on request, quoted separately",
        },
        {
          label: "Nile cruise, Red Sea and more",
          essentials: NO,
          signature: NO,
          full: YES,
        },
        {
          label: "Designed around your budget",
          essentials: NO,
          signature: NO,
          full: YES,
        },
      ],
    },
    {
      group: "Support",
      rows: [{ label: "24/7 WhatsApp concierge", essentials: YES, signature: YES, full: YES }],
    },
    {
      group: "Tickets",
      rows: [
        {
          label: "Concert tickets",
          essentials: CONCERT_TICKETS_LINE,
          signature: CONCERT_TICKETS_LINE,
          full: CONCERT_TICKETS_LINE,
        },
      ],
    },
  ];
}

/* ------------------------------------------------------------------ */
/* Itinerary                                                           */
/* ------------------------------------------------------------------ */

const ITINERARY_COPY = {
  arrivalTitle: "Touchdown in Egypt",
  arrivalBody:
    "We meet you at the airport when you land and take you by private transfer straight to your hotel, so you can rest and settle in. Feeling energetic? Cairo, the city that never sleeps, is right outside your door — ask us for ideas and we'll point you to the best of it. (Optional city exploration, not included.)",
  arrivalItems: [
    "Airport meet and greet with a private transfer to your hotel.",
    "Time to rest and settle in.",
    "Cairo, the city that never sleeps, is right outside your door — ask us for ideas.",
    "Optional city exploration is not included.",
  ],
  cairoDayTitle: "Your day in Cairo",
  cairoDayBody:
    "A day at your own pace. Ask us to add any optional experience — the Grand Egyptian Museum, Old Cairo, Khan el-Khalili, Saqqara and more. (Optional experiences are not included.)",
  cairoDayItems: [
    "A day at your own pace.",
    "Ask us to add any optional experience — the Grand Egyptian Museum, Old Cairo, Khan el-Khalili, Saqqara and more.",
    "Optional experiences are not included.",
  ],
  pyramidsTitle: "The Pyramids of Giza and the Sphinx",
  pyramidsBody:
    "A guided day at the Pyramids of Giza and the Sphinx, the last surviving wonder of the ancient world, with a licensed Egyptologist. Entrance tickets and a private round-trip transfer are included. Optional lunch with a Pyramids view is available and not included.",
  pyramidsItems: [
    "Guided day at the Pyramids of Giza and the Sphinx with a licensed Egyptologist.",
    "Entrance tickets included.",
    "Private round-trip transfer included.",
    "Optional lunch with a Pyramids view is available and not included.",
  ],
  showBody:
    "The night you came for. Enjoy a slow morning and breakfast, then head to {event} at {venue}. Your private transfer takes you to the show and brings you back to your hotel. " +
    CONCERT_TICKETS_LINE,
  showItems: [
    "Slow morning and breakfast at your hotel.",
    "Private transfer to {event} at {venue}, and back to your hotel after the show.",
    CONCERT_TICKETS_LINE,
  ],
  restTitle: "Rest and recover",
  restBody: "Sleep in and take it easy after the show. Recover, enjoy the hotel or add an optional experience.",
  restItems: [
    "Sleep in and take it easy after the show.",
    "Enjoy the hotel or add an optional experience.",
  ],
  departureBody:
    "Breakfast, check-out, then a private transfer to the airport for your flight home. Extending your stay is available. Ask us for a quote.",
  departureItems: [
    "Breakfast and check-out.",
    "Private transfer to the airport for your flight home.",
    "Extending your stay is available — ask us for a quote.",
  ],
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
  const fillItems = (items: string[]) => items.map(fill);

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
    {
      title: ITINERARY_COPY.arrivalTitle,
      description: ITINERARY_COPY.arrivalBody,
      items: fillItems(ITINERARY_COPY.arrivalItems),
    },
  ];

  let pyramidsPending = tier === "signature";
  const pushOrPyramids = (fallback: Omit<ItineraryDay, "day">) => {
    if (pyramidsPending) {
      days.push({
        title: ITINERARY_COPY.pyramidsTitle,
        description: ITINERARY_COPY.pyramidsBody,
        items: fillItems(ITINERARY_COPY.pyramidsItems),
        badge: "Included",
      });
      pyramidsPending = false;
    } else {
      days.push(fallback);
    }
  };

  for (let i = 0; i < exploreBefore; i += 1) {
    pushOrPyramids({
      title: ITINERARY_COPY.cairoDayTitle,
      description: ITINERARY_COPY.cairoDayBody,
      items: fillItems(ITINERARY_COPY.cairoDayItems),
    });
  }

  for (let i = 0; i < showNights; i += 1) {
    days.push({
      title:
        showNights > 1
          ? `Show night ${i + 1} of ${showNights}: ${ctx.event}`
          : `Show day: ${ctx.event}`,
      description: fill(ITINERARY_COPY.showBody),
      items: fillItems(ITINERARY_COPY.showItems),
    });
  }

  for (let i = 0; i < restAfter; i += 1) {
    pushOrPyramids({
      title: ITINERARY_COPY.restTitle,
      description: ITINERARY_COPY.restBody,
      items: fillItems(ITINERARY_COPY.restItems),
    });
  }

  if (pyramidsPending) {
    days.push({
      title: ITINERARY_COPY.pyramidsTitle,
      description: ITINERARY_COPY.pyramidsBody,
      items: fillItems(ITINERARY_COPY.pyramidsItems),
      badge: "Included",
    });
  }

  days.push({
    title: "Departure",
    description: ITINERARY_COPY.departureBody,
    items: fillItems(ITINERARY_COPY.departureItems),
  });

  return days.map((day, index) => ({ day: index + 1, ...day }));
}

/* ------------------------------------------------------------------ */
/* FAQs                                                                */
/* ------------------------------------------------------------------ */

export interface PackageFaq {
  question: string;
  answer: string;
  /** Optional link rendered after the answer in the visible FAQ. */
  link?: { href: string; label: string };
}

/**
 * The eight package FAQs. Exactly these eight appear on every event page (the
 * same set is mirrored by the visible FAQ and the FAQPage JSON-LD), so the
 * wording never drifts between events.
 */
export function packageFaqs(_region: PackageRegion): PackageFaq[] {
  return [
    {
      question: "What does the package include?",
      answer:
        "Hotel with breakfast, private airport and concert transfers and a 24/7 WhatsApp concierge. Signature adds a Pyramids and Sphinx day with a licensed Egyptologist.",
    },
    {
      question: "Can you add my concert tickets?",
      answer: `Yes. ${CONCERT_TICKETS_LINE}`,
    },
    {
      question: "What is the difference between Essentials and Signature?",
      answer: "Signature adds the Pyramids and Sphinx day.",
    },
    {
      question: "Which hotel can I choose?",
      answer: "A 3, 4 or 5 star hotel. We confirm available options and prices in your quote.",
    },
    {
      question: "Can I add tours or extend my stay?",
      answer: "Yes. Add tours, a Nile cruise or the Red Sea, or stay longer. Ask us for a quote.",
    },
    {
      question: "How do I book?",
      answer:
        "Pick a package and send the short form. We reply on WhatsApp with availability and a written quote. You pay nothing until you approve it.",
    },
    {
      question: "How do I get from the airport to the hotel and the show?",
      answer:
        "We meet you at the airport and arrange every private transfer, including to and from the show.",
    },
    {
      question: "Is it safe?",
      answer:
        "Large events at the Pyramids run with managed entry and security. Follow the organiser's instructions and read our Egypt safety guide.",
      link: { href: "/is-egypt-safe", label: "Egypt safety guide" },
    },
  ];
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
 * unambiguous range (e.g. "May 18–20, 2027" → 3, "November 5–6, 2027" → 2).
 * Falls back to 1 for a single date or a multi-night listing such as
 * "March 19 & 26, 2027", where guests choose one night.
 */
export function deriveShowNights(event: Event): number {
  // An owner-confirmed count wins: "Show night" days render only for verified dates.
  if (typeof event.verifiedShowNights === "number" && event.verifiedShowNights > 0) {
    return event.verifiedShowNights;
  }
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
    priceBasisConfirmed: override?.priceBasisConfirmed ?? false,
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
    /**
     * Default false: the day-by-day plan is illustrative until the owner
     * confirms the final written itinerary. Flip per tier once verified.
     */
    itineraryVerified: false,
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
