/**
 * Itinerary model.
 *
 * An itinerary day lists its items explicitly so the UI can distinguish:
 *   - included activities,
 *   - optional activities (with a price only when the owner supplied one),
 *   - protected free time,
 *   - show nights.
 *
 * `verified` is false for illustrative days. While false the timeline shows the
 * banner "Illustrative itinerary. Final plan confirmed in writing." and never
 * presents the day as a confirmed offer.
 */

import { z } from "zod";
import { fromPriceSchema, isoDate, nonEmpty } from "@/schemas/common";

export const itineraryItemTypeSchema = z.enum(["included", "optional", "free_time", "show_night"]);
export type ItineraryItemType = z.infer<typeof itineraryItemTypeSchema>;

export const itineraryScopeSchema = z.enum(["group", "private"]);
export type ItineraryScope = z.infer<typeof itineraryScopeSchema>;

export const itineraryItemSchema = z.object({
  title: nonEmpty,
  type: itineraryItemTypeSchema,
  /** Whether the activity runs with the group or privately. Optional. */
  scope: itineraryScopeSchema.optional(),
  /** A time is only set when the owner has confirmed it. */
  timing: nonEmpty.optional(),
  duration: nonEmpty.optional(),
  transport: nonEmpty.optional(),
  meals: nonEmpty.optional(),
  guide: nonEmpty.optional(),
  notes: nonEmpty.optional(),
  /** Optional add-on price, shown only when verified. */
  price: fromPriceSchema.optional(),
});
export type ItineraryItem = z.infer<typeof itineraryItemSchema>;

export const itineraryDaySchema = z.object({
  dayNumber: z.number().int().positive(),
  date: isoDate.optional(),
  title: nonEmpty,
  summary: nonEmpty,
  /** Public path to a photo; the UI hides the block when the file is missing. */
  photo: nonEmpty.optional(),
  items: z.array(itineraryItemSchema).default([]),
  verified: z.boolean().default(false),
});
export type ItineraryDay = z.infer<typeof itineraryDaySchema>;

export const itineraryTierSchema = z.enum(["essentials", "signature", "full", "social"]);
export type ItineraryTier = z.infer<typeof itineraryTierSchema>;

export const itinerarySchema = z.object({
  id: nonEmpty,
  eventSlug: nonEmpty.optional(),
  tier: itineraryTierSchema.optional(),
  days: z.array(itineraryDaySchema).min(1),
  /** True only when the whole itinerary is confirmed with the owner. */
  verified: z.boolean().default(false),
});
export type Itinerary = z.infer<typeof itinerarySchema>;

/** Banner copy shown whenever an itinerary is not yet verified. */
export const ITINERARY_ILLUSTRATIVE_BANNER =
  "Illustrative itinerary. Final plan confirmed in writing.";
