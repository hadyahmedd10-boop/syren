/**
 * Team member model.
 *
 * Group Travel Experience has NO travelling host. Team entries here describe the
 * in-destination team ("our team on the ground") and must never be presented as
 * group leaders or accompaniment.
 */

import { z } from "zod";
import { nonEmpty } from "@/schemas/common";

export const teamMemberSchema = z.object({
  id: nonEmpty,
  name: nonEmpty,
  role: nonEmpty,
  photo: nonEmpty.optional(),
  bio: nonEmpty.optional(),
});
export type TeamMember = z.infer<typeof teamMemberSchema>;

/** The on-ground support statement shown on Group Travel Experience pages. */
export const ON_GROUND_TEAM_STATEMENT =
  "Our team on the ground in Egypt looks after you throughout your stay.";
