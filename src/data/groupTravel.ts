/**
 * "Group Travel Experience" departures.
 *
 * One departure is generated for every event that ships a travel page, from the
 * event's own data (name, dates, venue) plus the shared Group Travel Experience terms in
 * `SHARED_TERMS`. Nothing is invented per event: the hotel terms, ticket policy,
 * transfer options and itinerary shape are shared, and only the event's own name,
 * dates and venue are substituted. Each generated departure reaches the site only
 * when it passes `checkGroupTravelDeparture` (required fields + schema +
 * `published`).
 *
 * Group Travel Experience is gated behind `features.groupTravel` and is a separate
 * path — it never appears as a fourth package tier.
 */

import { PRICE_BASIS } from "@/schemas/common";
import {
  checkGroupTravelDeparture,
  type GroupTravelDeparture,
  type GroupTravelItineraryDay,
} from "@/schemas/groupTravel";
import { deriveEventEndIso } from "@/data/packageTemplates";
import { events, type Event } from "@/data/events";

/**
 * The events that ship a Group Travel Experience departure. Keep this list aligned with
 * the events that have a travel page; adding a slug here publishes a departure.
 */
const GROUP_TRAVEL_EVENT_SLUGS = [
  "anyma-pyramids",
  "zamna-giza-10th-anniversary",
  "starlight-festival-2027",
  "shakira-live-performance",
] as const;

/**
 * Stable departure ids. The ANYMA departure id is referenced by that event's
 * `travelOptions` in `src/data/events.ts`, so it must not change.
 */
const DEPARTURE_ID_BY_SLUG: Record<string, string> = {
  "anyma-pyramids": "group-travel-experience-anyma-aden-millennium-2027",
};

/**
 * Departure end dates that cannot be derived from the display date. ANYMA has
 * two standalone show nights ("March 19 & 26, 2027"), so the owner's supplied
 * departure end date is pinned here rather than derived.
 */
const DEPARTURE_END_BY_SLUG: Record<string, string> = {
  "anyma-pyramids": "2027-03-26",
};

/** The shared Group Travel Experience terms — identical for every departure. */
const SHARED_TERMS = {
  name: "Group Travel Experience — Solo & Couples Experience",
  releaseLabel: "Second Release",
  singleSupplementNote:
    "Prices are per person based on 2 sharing one room; a single supplement may apply. We do not match roommates — there is no room-sharing with strangers.",
  ticketPolicy:
    "Concert ticket included, subject to tier availability. Late bookings may carry an extra ticket charge.",
  cancellationStatement: "Confirmed in writing before payment.",
  onGroundTeamStatement:
    "Our team on the ground looks after you throughout your stay. No host or group leader travels with the group.",
} as const;

/**
 * The shared illustrative itinerary. Every day is built from the experience
 * types already stated by the owner (arrival and transfer, welcome gathering,
 * guided Cairo and Giza highlight, free day, show night, optional farewell,
 * departure). The show night sits at the centre of the trip; only its date,
 * event name and venue change between events.
 */
function buildItinerary(event: Event): GroupTravelItineraryDay[] {
  return [
    {
      day: 1,
      title: "Arrival and transfer",
      description:
        "We meet you on arrival and take you to your hotel. Choose the group transfer (arrive by 12:00) or a private airport transfer at an extra charge.",
      badge: "Group",
      items: ["Travellers arrange their own flights — Syren does not sell flights."],
    },
    {
      day: 2,
      title: "Welcome gathering",
      description:
        "An optional welcome gathering to meet the others travelling on this departure. Nothing is compulsory — come along only if you want to.",
      badge: "Optional",
    },
    {
      day: 3,
      title: "Guided Cairo and Giza highlight",
      description:
        "A guided highlight of Cairo and Giza with our team on the ground, so the show stays the centre of the trip.",
      badge: "Group",
    },
    {
      day: 4,
      title: "Show night",
      description: `The centre of the trip: ${event.displayDate ?? event.date} — ${event.title} at ${event.location}. Our team on the ground is on hand if you need anything.`,
      badge: "Show night",
    },
    {
      day: 5,
      title: "Free day",
      description:
        "A day at your own pace. Free time is always protected — join an optional moment only if you want to.",
      badge: "Free time",
    },
    {
      day: 6,
      title: "Optional farewell",
      description: "An optional farewell moment with the group before you head home.",
      badge: "Optional",
    },
    {
      day: 7,
      title: "Departure",
      description:
        "Check out and transfer to the airport for your flight home. Arrival and departure dates are confirmed when you enquire.",
      badge: "Group",
    },
  ];
}

/** Build one departure from an event plus the shared terms. */
function buildGroupTravelDeparture(event: Event): GroupTravelDeparture {
  const end = deriveEventEndIso(event) ?? DEPARTURE_END_BY_SLUG[event.slug] ?? event.date;
  return {
    id: DEPARTURE_ID_BY_SLUG[event.slug] ?? `group-travel-experience-${event.slug}`,
    name: SHARED_TERMS.name,
    eventSlug: event.slug,
    dates: { start: event.date, end },
    displayDates: event.displayDate ?? event.date,
    priceBasis: PRICE_BASIS,
    stayWindows: [],
    releaseLabel: SHARED_TERMS.releaseLabel,
    transferOptions: {
      group: { arrivalBy: "12:00" },
      private: { extraCharge: true },
    },
    occupancyOptions: ["solo", "couple"],
    singleSupplementNote: SHARED_TERMS.singleSupplementNote,
    ticketPolicy: SHARED_TERMS.ticketPolicy,
    ageMin: 18,
    cancellationStatement: SHARED_TERMS.cancellationStatement,
    onGroundTeamStatement: SHARED_TERMS.onGroundTeamStatement,
    itinerary: buildItinerary(event),
    fromPrice: null,
    published: true,
  };
}

/** Generated departures — one for every event that has a travel page. */
export const groupTravelDepartures: GroupTravelDeparture[] = GROUP_TRAVEL_EVENT_SLUGS.map(
  (slug) => events.find((event) => event.slug === slug)
)
  .filter((event): event is Event => Boolean(event))
  .map(buildGroupTravelDeparture);

/** Departures that pass validation and are marked published, ready to render. */
export function getPublishableDepartures(): GroupTravelDeparture[] {
  return groupTravelDepartures.flatMap((input) => {
    const result = checkGroupTravelDeparture(input);
    return result.ok ? [result.departure] : [];
  });
}

/** Publishable departures for one event slug. */
export function getDeparturesForEvent(eventSlug: string): GroupTravelDeparture[] {
  return getPublishableDepartures().filter((departure) => departure.eventSlug === eventSlug);
}
