/**
 * Package templates.
 *
 * Two tiers (Essentials and Signature) are defined once here and generated for
 * every upcoming event in `src/data/events.ts`. A newly added event therefore
 * gets both packages with no extra work.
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
export type PackageTier = "essentials" | "signature";

/**
 * Region of the event, used to decide which itinerary days apply.
 * "giza" covers Giza and Cairo (the Pyramids day holds); everything else is "other".
 */
export type PackageRegion = "giza" | "other";

export function getEventRegion(event: Pick<Event, "city"> & { region?: PackageRegion }): PackageRegion {
  if (event.region) return event.region;
  const city = (event.city ?? "").toLowerCase();
  return city.includes("giza") || city.includes("cairo") ? "giza" : "other";
}

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
  badge?: "Included" | "Optional";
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

export type EventPackageOverride = Partial<Record<PackageTier, TierOverride>>;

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

const TIER_NIGHTS: Record<PackageTier, number> = { essentials: 3, signature: 4 };

export function tierNights(tier: PackageTier): number {
  return TIER_NIGHTS[tier];
}

export function tierLengthLabel(tier: PackageTier): string {
  return tier === "essentials" ? "4 days, 3 nights" : "5 days, 4 nights";
}

/** Tier intro, region aware. */
export function tierIntro(tier: PackageTier, region: PackageRegion): string {
  if (region === "giza") {
    return tier === "essentials"
      ? "Everything you need for {event}, handled. A comfortable 3-4 star hotel matched to your preference, private transfers in late-model cars, a visit to the Pyramids, and our team a message away."
      : "Everything in Essentials, plus an extra night to recover and an evening in one of Cairo's most famous bazaars.";
  }
  return tier === "essentials"
    ? "Everything you need for {event}, handled. A comfortable 3-4 star hotel matched to your preference, private transfers in late-model cars, and our team a message away."
    : "Everything in Essentials, plus an extra night to recover.";
}

/**
 * Included list for a tier, region aware. Unconfirmed items are kept with
 * `confirmed: false` and hidden everywhere until the owner confirms them.
 */
export function tierIncludes(tier: PackageTier, region: PackageRegion): PackageInclusion[] {
  const nights = tierNights(tier);
  const items: PackageInclusion[] = [
    { text: "Airport meet and greet", confirmed: true },
    { text: "Private airport transfers (arrival and departure)", confirmed: true },
    { text: "Private transfers to and from the venue on show night", confirmed: true },
    {
      text: `${nights} nights in a 3-4 star hotel matched to your preference, with breakfast`,
      confirmed: true,
    },
  ];
  if (region === "giza") {
    items.push({ text: "A visit to the Pyramids of Giza and the Sphinx", confirmed: true });
  }
  items.push({ text: "Late-model, air-conditioned private vehicles", confirmed: true });
  if (tier === "signature" && region === "giza") {
    items.push({ text: "The Khan el-Khalili evening tour with a coffee stop", confirmed: true });
  }
  items.push({ text: "24/7 Syren WhatsApp concierge", confirmed: true });

  // Hidden until the owner confirms (confirmed: false).
  if (region === "giza") {
    items.push({ text: "A guide at the Pyramids", confirmed: false });
    items.push({ text: "Pyramids entry fees", confirmed: false });
  }
  return items;
}

const ESSENTIALS_INCLUDES = tierIncludes("essentials", "giza");
const SIGNATURE_INCLUDES = tierIncludes("signature", "giza");

export const TIER_TEMPLATES: Record<PackageTier, { label: string; includes: PackageInclusion[] }> = {
  essentials: { label: "Essentials", includes: ESSENTIALS_INCLUDES },
  signature: { label: "Signature", includes: SIGNATURE_INCLUDES },
};

export const TIER_ORDER: PackageTier[] = ["essentials", "signature"];

/* ------------------------------------------------------------------ */
/* Comparison table                                                    */
/* ------------------------------------------------------------------ */

export interface PackageComparisonRow {
  label: string;
  essentials: string;
  signature: string;
}

const INCLUDED = "Included";
const NOT_INCLUDED = "—";

/** Comparison rows, region aware (Pyramids/Khan rows only apply to "giza"). */
export function packageComparison(region: PackageRegion): PackageComparisonRow[] {
  const rows: PackageComparisonRow[] = [
    { label: "Nights", essentials: "3 nights", signature: "4 nights" },
    { label: "Hotel stay with breakfast", essentials: INCLUDED, signature: INCLUDED },
    { label: "Private airport transfers", essentials: INCLUDED, signature: INCLUDED },
    { label: "Show-night transfers", essentials: INCLUDED, signature: INCLUDED },
  ];
  if (region === "giza") {
    rows.push({ label: "Pyramids and Sphinx visit", essentials: INCLUDED, signature: INCLUDED });
    rows.push({
      label: "Khan el-Khalili evening tour with coffee stop",
      essentials: NOT_INCLUDED,
      signature: INCLUDED,
    });
  }
  rows.push({ label: "Rest day after the show", essentials: NOT_INCLUDED, signature: INCLUDED });
  return rows;
}

/* ------------------------------------------------------------------ */
/* Itinerary                                                           */
/* ------------------------------------------------------------------ */

const ITINERARY_COPY = {
  arrivalTitle: "Touchdown in Egypt",
  arrivalBodyGiza:
    "We meet you at the airport when you land and take you by private transfer straight to your hotel, so you can rest and settle in. Feeling energetic? Cairo, the city that never sleeps, is right outside your door. Ask us for ideas and we'll point you to the best of it. (Optional city exploration, not included.)",
  arrivalBodyOther:
    "We meet you at the airport when you land and take you by private transfer straight to your hotel, so you can rest and settle in. Ask us for ideas for your free time and we'll point you to the best of it. (Optional experiences are not included.)",
  pyramidsTitle: "The Pyramids of Giza and the Sphinx",
  pyramidsBody:
    "A visit to the Pyramids of Giza and the Sphinx, the last surviving wonder of the ancient world. Afterwards, enjoy an optional lunch with the Pyramids in view. (Lunch is optional and not included.)",
  showBody:
    "The night you came for. Enjoy a slow morning and breakfast, then head to {event} at {venue}. Your private transfer takes you to the show and brings you back to your hotel. Tickets can be added to your package. We secure them for you, subject to the tier available at the time you book.",
  restKhanTitle: "Rest, then Khan el-Khalili at night",
  restKhanBody:
    "Sleep in, take it easy and recover after the show. In the evening we take you on a tour of Khan el-Khalili, one of Cairo's oldest and most famous bazaars, with a coffee stop to taste the local culture.",
  restTitle: "Rest day after the show",
  restBody: "Sleep in, take it easy and recover after the show.",
  departureEssentials:
    "Breakfast, check-out, then a private transfer to the airport for your flight home. Want more time in Egypt? Extending your stay is available. Ask us for a quote.",
  departureSignature:
    "Breakfast, check-out, then a private transfer to the airport. Extending your stay is available. Ask us for a quote.",
};

/**
 * Build the day-by-day itinerary for a tier, filling {event} and {venue}.
 * Region "other" shows only Day 1, the show day and departure (plus the
 * Signature rest day without the Khan el-Khalili tour).
 */
export function buildItinerary(
  tier: PackageTier,
  region: PackageRegion,
  ctx: { event: string; venue: string }
): ItineraryDay[] {
  const fill = (value: string) =>
    value.replace(/\{event\}/g, ctx.event).replace(/\{venue\}/g, ctx.venue);

  const days: Omit<ItineraryDay, "day">[] = [];
  days.push({
    title: ITINERARY_COPY.arrivalTitle,
    description: fill(region === "giza" ? ITINERARY_COPY.arrivalBodyGiza : ITINERARY_COPY.arrivalBodyOther),
  });

  if (region === "giza") {
    days.push({
      title: ITINERARY_COPY.pyramidsTitle,
      description: fill(ITINERARY_COPY.pyramidsBody),
      badge: "Included",
    });
  }

  days.push({
    title: `Show day: ${ctx.event}`,
    description: fill(ITINERARY_COPY.showBody),
  });

  if (tier === "signature") {
    days.push(
      region === "giza"
        ? {
            title: ITINERARY_COPY.restKhanTitle,
            description: fill(ITINERARY_COPY.restKhanBody),
            badge: "Included",
          }
        : { title: ITINERARY_COPY.restTitle, description: ITINERARY_COPY.restBody }
    );
  }

  days.push({
    title: "Departure",
    description: tier === "essentials" ? ITINERARY_COPY.departureEssentials : ITINERARY_COPY.departureSignature,
  });

  return days.map((day, index) => ({ day: index + 1, ...day }));
}

/* ------------------------------------------------------------------ */
/* FAQs                                                                */
/* ------------------------------------------------------------------ */

export interface PackageFaq {
  question: string;
  answer: string;
}

/** FAQs shown on every package surface. Region aware (Pyramids/Khan only for "giza"). */
export function packageFaqs(region: PackageRegion): PackageFaq[] {
  const faqs: PackageFaq[] = [
    {
      question: "Are festival tickets included?",
      answer:
        "Festival tickets are an add-on. We can secure them with your package, subject to the tier available at the time you book.",
    },
    {
      question: "What is the difference between Essentials and Signature?",
      answer:
        region === "giza"
          ? "Essentials is a 4-day, 3-night stay with a 3-4 star hotel and breakfast, private airport and show-night transfers and a visit to the Pyramids of Giza and the Sphinx. Signature is a 5-day, 4-night stay that adds a rest day and the Khan el-Khalili evening tour with a coffee stop."
          : "Essentials is a 4-day, 3-night stay with a 3-4 star hotel and breakfast and private airport and show-night transfers. Signature is a 5-day, 4-night stay that adds an extra night to recover after the show.",
    },
    {
      question: "Can I extend my stay?",
      answer: "Yes. Extending your stay is available. Ask us for a quote.",
    },
    {
      question: "Is breakfast included?",
      answer: "Yes. Breakfast is included with your hotel stay.",
    },
    {
      question: "Which hotel will I stay in?",
      answer:
        "A 3-4 star hotel matched to your preference. Hotel details and prices are shared when you enquire.",
    },
    {
      question: "Can I customise my trip?",
      answer: CUSTOMISE_NOTE,
    },
    {
      question: "What cars do you use?",
      answer: "Private, late-model, air-conditioned vehicles.",
    },
    {
      question: "How do I book?",
      answer:
        "Send us your details and we'll message you on WhatsApp to confirm availability, inclusions and a written quote. Nothing is charged until you approve.",
    },
  ];
  if (region === "giza") {
    faqs.push({
      question: "Is the Pyramids visit included?",
      answer: "Yes, in both packages. Lunch is optional and not included.",
    });
    faqs.push({
      question: "Is the coffee stop included?",
      answer: "Yes, in the Signature package, on the Khan el-Khalili tour.",
    });
  }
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
 * Suggested stay (flexible): arrival two days before the first date, departure
 * the day after the last date (Essentials) or two days after (Signature).
 * Returns null when no confident end date can be derived.
 */
export function suggestedStayWindow(event: Event): StayWindow | null {
  const endIso = deriveEventEndIso(event);
  if (!endIso) return null;

  const checkIn = addDays(event.date, -2);
  const checkOut = addDays(endIso, 2);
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
 *  - arrival = show date − 2 days
 *  - Essentials departs show date + 1 (3 nights); Signature departs + 2 (4 nights)
 */
export function suggestedTierWindow(event: Event, tier: PackageTier): StayWindow {
  const start = event.date;
  const end = deriveEventEndIso(event) ?? event.date;
  const checkIn = addDays(start, -2);
  const checkOut = addDays(end, tier === "essentials" ? 1 : 2);
  return {
    checkIn,
    checkOut,
    nights: nightsBetween(checkIn, checkOut),
    showDate: start,
    flexible: true,
  };
}

function buildPackage(event: Event, tier: PackageTier, override?: TierOverride): FestivalPackage {
  const template = TIER_TEMPLATES[tier];
  const eventLabel = shortEventName(event.title);
  const region = getEventRegion(event);

  const stayWindows =
    override?.stayWindows !== undefined ? override.stayWindows : [suggestedTierWindow(event, tier)];

  return {
    id: `${event.slug}-${tier}`,
    eventSlug: event.slug,
    name: override?.name ?? `${eventLabel} ${template.label}`,
    tier,
    region,
    stayWindows,
    includes: [...tierIncludes(tier, region), ...(override?.extraIncludes ?? [])],
    excludes: PACKAGE_EXCLUDES,
    hotelOptions: override?.hotelOptions ?? [],
    priceFrom: override?.priceFrom ?? null,
    currency: "USD",
    priceNote: "Price on request",
    deposit: override?.deposit ?? null,
    status: override?.status ?? "enquire",
    ctaLabel: "Join the early-access list",
    intro: tierIntro(tier, region).replace(/\{event\}/g, eventLabel),
    itinerary: buildItinerary(tier, region, { event: eventLabel, venue: event.location }),
    nights: tierNights(tier),
    lengthLabel: tierLengthLabel(tier),
  };
}

/**
 * Generate both packages for every upcoming event that is not excluded.
 * Past events get no generated package unless an override explicitly says so —
 * overrides are only consulted for events that pass the upcoming filter.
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
      return TIER_ORDER.map((tier) => buildPackage(event, tier, override[tier]));
    });
}
