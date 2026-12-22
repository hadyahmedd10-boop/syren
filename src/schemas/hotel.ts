/**
 * Hotel model.
 *
 * Rules enforced by the data (not the component):
 *   - A named hotel is only shown when it is `confirmed` AND the owner supplied
 *     the name. Otherwise the UI shows the star category + the line
 *     "Named hotel confirmed in writing before payment".
 *   - Never use ranking claims ("top rated"). `categoryStars` is a factual star
 *     rating only.
 */

import { z } from "zod";
import { nonEmpty } from "@/schemas/common";

export const hotelStarSchema = z.union([z.literal(3), z.literal(4), z.literal(5)]);
export type HotelStars = z.infer<typeof hotelStarSchema>;

export const hotelSchema = z.object({
  id: nonEmpty,
  /** Only present when the owner has confirmed the property. */
  name: nonEmpty.optional(),
  categoryStars: hotelStarSchema,
  area: nonEmpty,
  photos: z.array(nonEmpty).default([]),
  roomCategories: z.array(nonEmpty).default([]),
  mealPlan: nonEmpty.optional(),
  occupancyTypes: z.array(z.enum(["single", "double", "twin", "triple"])).default([]),
  facilities: z.array(nonEmpty).default([]),
  distanceToVenue: nonEmpty.optional(),
  cancellationPolicy: nonEmpty.optional(),
  /** Owner-confirmed. Unconfirmed hotels render the category + confirmation line. */
  confirmed: z.boolean().default(false),
});
export type Hotel = z.infer<typeof hotelSchema>;

/** The visible name for a hotel: the confirmed name, or the category only. */
export function hotelDisplayName(hotel: Pick<Hotel, "name" | "categoryStars" | "confirmed">): string {
  if (hotel.confirmed && hotel.name) return hotel.name;
  return `${hotel.categoryStars}-star hotel`;
}

/** Shown in place of a hotel name until the owner confirms one in writing. */
export const HOTEL_CONFIRMATION_NOTE = "Named hotel confirmed in writing before payment";
