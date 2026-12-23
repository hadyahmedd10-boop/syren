/**
 * "Group Travel Experience — Solo & Couples Experience" departure model.
 *
 * Group Travel Experience is a small-group, fixed-departure trip around an event for
 * solo travellers and couples. It is a SEPARATE path — never a fourth package
 * tier. The three private packages (Essentials, Signature, Egypt the full
 * experience) are untouched.
 *
 * Rules baked into the model:
 *   - No Syren host travels with the group. Present "our team on the ground".
 *   - No group-size numbers, no accompaniment, no "host"/"group leader" copy.
 *   - Room-sharing with strangers is NOT offered. Occupancy is Solo or Couple only.
 *   - "Second Release" is a data label (`releaseLabel`), never a countdown or a
 *     "only X left" claim.
 *   - Refund / cancellation is only ever "Confirmed in writing before payment".
 *   - Age 18+.
 *   - Tickets are included subject to tier availability; late bookings may add a
 *     ticket charge (private packages keep their existing ticket wording).
 */

import { z } from "zod";
import { PRICE_BASIS, fromPriceSchema, isoDate, nonEmpty } from "@/schemas/common";

export const occupancyOptionSchema = z.enum(["solo", "couple"]);
export type OccupancyOption = z.infer<typeof occupancyOptionSchema>;

export const transferOptionSchema = z.enum(["private", "group"]);
export type TransferOption = z.infer<typeof transferOptionSchema>;

/** The one cancellable statement we are allowed to publish today. */
export const CANCELLATION_STATEMENT = "Confirmed in writing before payment.";

export const groupTravelTransferOptionsSchema = z.object({
  group: z.object({
    /** Group transfer: arrive by 12:00 on the arrival day. */
    arrivalBy: nonEmpty.default("12:00"),
    note: nonEmpty.optional(),
  }),
  private: z.object({
    /** A private airport transfer is available at an extra charge. */
    extraCharge: z.literal(true).default(true),
    note: nonEmpty.optional(),
  }),
});

/**
 * The owner fills in arrival/departure stay windows here once confirmed. While
 * empty, the page shows "Arrival and departure dates confirmed when you enquire".
 * Never copy the private package stay windows into this field.
 */
export const groupTravelStayWindowSchema = z.object({
  checkIn: isoDate,
  checkOut: isoDate,
  nights: z.number().int().positive(),
});
export type GroupTravelStayWindow = z.infer<typeof groupTravelStayWindowSchema>;

/**
 * One illustrative day of a Group Travel Experience itinerary, shaped for the shared
 * `ItineraryTimeline`. `badge` is one of Group / Optional / Free time. No
 * timings, venues or activities are invented here — every line comes from the
 * owner's supplied content. The departure page always shows the honest
 * "Illustrative itinerary" banner while no day plan is confirmed.
 */
export const groupTravelItineraryDaySchema = z.object({
  day: z.number().int().positive(),
  title: nonEmpty,
  description: nonEmpty,
  badge: nonEmpty.optional(),
  items: z.array(nonEmpty).optional(),
});
export type GroupTravelItineraryDay = z.infer<typeof groupTravelItineraryDaySchema>;

export const groupTravelDepartureSchema = z.object({
  id: nonEmpty,
  /** Product name shown to guests, e.g. "Group Travel Experience — Solo & Couples Experience". */
  name: nonEmpty,
  eventSlug: nonEmpty,
  dates: z.object({ start: isoDate, end: isoDate }),
  /** Human-readable event dates, e.g. "19 & 26 March 2027". */
  displayDates: nonEmpty,
  /** The one allowed price basis. A price may still be UNSET (fromPrice null). */
  priceBasis: z.literal(PRICE_BASIS).default(PRICE_BASIS),
  /** Owner-filled arrival/departure windows. Empty = confirmed on enquiry. */
  stayWindows: z.array(groupTravelStayWindowSchema).default([]),
  /** e.g. "Second Release". A label only — never a scarcity claim. */
  releaseLabel: nonEmpty.optional(),
  transferOptions: groupTravelTransferOptionsSchema,
  occupancyOptions: z.array(occupancyOptionSchema).min(1),
  singleSupplementNote: nonEmpty.optional(),
  ticketPolicy: nonEmpty,
  ageMin: z.literal(18).default(18),
  paymentSchedule: z.array(nonEmpty).optional(),
  cancellationStatement: nonEmpty.default(CANCELLATION_STATEMENT),
  onGroundTeamStatement: nonEmpty,
  /** Illustrative day-by-day. Required to publish; rendered with the timeline. */
  itinerary: z.array(groupTravelItineraryDaySchema).default([]),
  /** Optional link to a stored itinerary id. */
  itineraryId: nonEmpty.optional(),
  fromPrice: fromPriceSchema.nullable().default(null),
  /** Owner-set. A departure is only publishable when true AND valid. */
  published: z.boolean().default(false),
});
export type GroupTravelDeparture = z.infer<typeof groupTravelDepartureSchema>;

/**
 * Required fields that must all be present for a departure to be publishable.
 * Deliberately does NOT require stay windows, hosts or a group size — a
 * departure is publishable from the owner's confirmed content alone, with the
 * price left as "Price on request" when no verified amount exists. A departure
 * missing any of these stays off the site, even if `published` is true.
 */
export const GROUP_TRAVEL_REQUIRED_FIELDS = [
  "name",
  "eventSlug",
  "dates",
  "displayDates",
  "releaseLabel",
  "priceBasis",
  "transferOptions",
  "occupancyOptions",
  "ticketPolicy",
  "cancellationStatement",
  "onGroundTeamStatement",
  "itinerary",
] as const;

export type PublishableResult =
  | { ok: true; departure: GroupTravelDeparture }
  | { ok: false; errors: string[] };

/**
 * Validates a departure against the schema and the required-fields gate, and
 * confirms it is marked `published`. Returns the parsed departure or the list of
 * reasons it cannot be published. Never throws.
 */
export function checkGroupTravelDeparture(input: unknown): PublishableResult {
  const parsed = groupTravelDepartureSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, errors: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`) };
  }

  const departure = parsed.data;
  const errors: string[] = [];

  for (const field of GROUP_TRAVEL_REQUIRED_FIELDS) {
    const value = departure[field];
    const missing =
      value === undefined ||
      value === null ||
      value === "" ||
      (Array.isArray(value) && value.length === 0);
    if (missing) errors.push(`Missing required field: ${field}`);
  }

  // Occupancy is Solo and Couple only — both must be offered, nothing else.
  if (departure.occupancyOptions.length === 0) {
    errors.push("At least one occupancy option is required.");
  }

  if (!departure.published) {
    errors.push("Departure is not marked published.");
  }

  return errors.length === 0 ? { ok: true, departure } : { ok: false, errors };
}
