/**
 * Review model.
 *
 * REAL reviews only. Never fabricate a review, a rating or a country. An
 * unverified review is not rendered (`verified` gate); the owner confirms each
 * one in `docs/HANDOVER.md` before it becomes visible.
 */

import { z } from "zod";
import { isoDate, nonEmpty, productLineSchema } from "@/schemas/common";

export const reviewSchema = z.object({
  id: nonEmpty,
  firstName: nonEmpty,
  country: nonEmpty.optional(),
  date: isoDate,
  source: nonEmpty,
  text: nonEmpty,
  eventSlug: nonEmpty.optional(),
  productLine: productLineSchema.optional(),
  photo: nonEmpty.optional(),
  verified: z.boolean().default(false),
});
export type Review = z.infer<typeof reviewSchema>;
