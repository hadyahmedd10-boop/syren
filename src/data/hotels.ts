/**
 * Hotels.
 *
 * EMPTY until the owner supplies real, confirmed properties. Never add a
 * placeholder or an invented hotel name — an unconfirmed entry must leave
 * `name` empty so the UI shows the star category and the confirmation line.
 */

import { hotelSchema, type Hotel } from "@/schemas/hotel";

/** Owner-supplied hotels. */
export const hotels: Hotel[] = [];

/** Hotels that pass schema validation, ready to render. */
export function getHotels(): Hotel[] {
  return hotels.flatMap((hotel) => {
    const parsed = hotelSchema.safeParse(hotel);
    return parsed.success ? [parsed.data] : [];
  });
}
