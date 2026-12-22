/**
 * Team members.
 *
 * EMPTY until the owner supplies real names, roles and photos. The Social
 * Escape has NO travelling host — these entries describe the in-destination
 * team ("our team on the ground"), never group leaders or accompaniment.
 */

import { teamMemberSchema, type TeamMember } from "@/schemas/team";

/** Owner-supplied team members. */
export const team: TeamMember[] = [];

/** Team members that pass schema validation, ready to render. */
export function getTeam(): TeamMember[] {
  return team.flatMap((member) => {
    const parsed = teamMemberSchema.safeParse(member);
    return parsed.success ? [parsed.data] : [];
  });
}
