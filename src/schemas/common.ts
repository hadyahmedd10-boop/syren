/**
 * Shared Zod primitives + the price model.
 *
 * These mirror the validators used by `scripts/festival-check.mjs` and
 * `src/lib/festivalContent.ts` so every content file is validated the same way.
 *
 * Rule: an unverified price is never shown. `fromPrice` is either a complete,
 * honest object or `null` (which renders as "Price on request").
 */

import { z } from "zod";

export const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** An ISO calendar date, e.g. "2027-03-19". */
export const isoDate = z.string().regex(ISO_DATE, "must be an ISO date (YYYY-MM-DD)");

/** A non-empty string. */
export const nonEmpty = z.string().min(1);

/** An http(s) URL. */
export const httpUrl = z
  .string()
  .refine((value) => /^https?:\/\//i.test(value), "must be an http(s) URL");

/** Which product family an option belongs to. */
export const productLineSchema = z.enum(["private", "group", "custom"]);
export type ProductLine = z.infer<typeof productLineSchema>;

/**
 * The single published price basis. Private packages are quoted per person;
 * the owner has not yet confirmed whether that is a 2-sharing basis, so no
 * "2 sharing" or "single supplement" wording is published on private packages
 * (see `priceBasisConfirmed`). A single supplement is never published unless
 * the owner supplies the amount.
 */
export const PRICE_BASIS = "per person" as const;

export const fromPriceSchema = z.object({
  amount: z.number().positive(),
  currency: z.string().min(1),
  basis: z.literal(PRICE_BASIS),
  /** Which package or departure this price applies to (owner-confirmed). */
  appliesTo: nonEmpty,
  /** Only a `verified: true` price is ever displayed. */
  verified: z.boolean(),
});
export type FromPrice = z.infer<typeof fromPriceSchema>;

/** Booking status shown as a badge; the value comes from data the owner sets. */
export const bookingStatusSchema = z.enum(["open", "limited", "waitlist", "ask", "sold_out"]);
export type BookingStatus = z.infer<typeof bookingStatusSchema>;

/** A travel option for an event: a private package or a Group Travel Experience departure. */
export const travelOptionSchema = z.object({
  productLine: productLineSchema,
  /** Links to a Package id (private/custom). */
  packageId: nonEmpty.optional(),
  /** Links to a GroupTravelDeparture id (group). */
  departureId: nonEmpty.optional(),
  status: bookingStatusSchema.default("ask"),
  fromPrice: fromPriceSchema.nullable().default(null),
  priceNote: nonEmpty.optional(),
});
export type TravelOption = z.infer<typeof travelOptionSchema>;

/**
 * Formats a verified price for display, or returns the honest fallback.
 * Never renders an unverified amount. Display form: "Starting from USD 650 per person".
 */
export function formatFromPrice(
  price: FromPrice | null | undefined,
  fallback = "Price on request"
): string {
  if (!price || !price.verified || !price.amount) return fallback;
  const amount = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(price.amount);
  return `Starting from ${price.currency} ${amount} ${price.basis}`;
}
