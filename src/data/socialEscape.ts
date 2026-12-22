/**
 * "The Social Escape" departures.
 *
 * The first live departure is the ANYMA — ÆDEN MILLENNIUM trip. Every line
 * below comes from the owner's supplied content; nothing is invented. The
 * departure reaches the site only when it passes `checkSocialEscapeDeparture`
 * (required fields + schema + `published`).
 *
 * The Social Escape is gated behind `features.socialEscape` and is a separate
 * path — it never appears as a fourth package tier.
 */

import { PRICE_BASIS } from "@/schemas/common";
import {
  checkSocialEscapeDeparture,
  type SocialEscapeDeparture,
} from "@/schemas/socialEscape";

/** Owner-supplied departures. */
export const socialEscapeDepartures: SocialEscapeDeparture[] = [
  {
    id: "social-escape-anyma-aden-millennium-2027",
    name: "The Social Escape — Solo & Couples Experience",
    eventSlug: "anyma-pyramids",
    dates: { start: "2027-03-19", end: "2027-03-26" },
    displayDates: "19 & 26 March 2027",
    priceBasis: PRICE_BASIS,
    stayWindows: [],
    releaseLabel: "Second Release",
    transferOptions: {
      group: { arrivalBy: "12:00" },
      private: { extraCharge: true },
    },
    occupancyOptions: ["solo", "couple"],
    singleSupplementNote:
      "Prices are per person based on 2 sharing one room; a single supplement may apply. We do not match roommates — there is no room-sharing with strangers.",
    ticketPolicy:
      "Concert ticket included, subject to tier availability. Late bookings may carry an extra ticket charge.",
    ageMin: 18,
    cancellationStatement: "Confirmed in writing before payment.",
    onGroundTeamStatement:
      "Our team on the ground looks after you throughout your stay. No host or group leader travels with the group.",
    fromPrice: null,
    published: true,
    itinerary: [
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
          "An optional welcome gathering to meet the others travelling on this departure. Nothing is compulsory.",
        badge: "Optional",
      },
      {
        day: 3,
        title: "Guided highlight",
        description:
          "A guided highlight of your stay around the show, with our team on the ground.",
        badge: "Group",
      },
      {
        day: 4,
        title: "Free day",
        description:
          "A day at your own pace. Free time is always protected — join an optional moment only if you want to.",
        badge: "Free time",
      },
      {
        day: 5,
        title: "Show night",
        description:
          "Your chosen show night: 19 or 26 March 2027, ANYMA — ÆDEN MILLENNIUM at the Great Pyramids of Giza. Nobody travels with you as a host — our team on the ground is on hand if you need anything.",
        badge: "Group",
      },
      {
        day: 6,
        title: "Farewell",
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
    ],
  },
];

/** Departures that pass validation and are marked published, ready to render. */
export function getPublishableDepartures(): SocialEscapeDeparture[] {
  return socialEscapeDepartures.flatMap((input) => {
    const result = checkSocialEscapeDeparture(input);
    return result.ok ? [result.departure] : [];
  });
}

/** Publishable departures for one event slug. */
export function getDeparturesForEvent(eventSlug: string): SocialEscapeDeparture[] {
  return getPublishableDepartures().filter((departure) => departure.eventSlug === eventSlug);
}
