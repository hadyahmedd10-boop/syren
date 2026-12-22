/**
 * "The Social Escape" departures.
 *
 * EMPTY until the owner supplies real departure dates, ticket policy and
 * on-ground-team statement for a specific event. A departure only reaches the
 * site when it passes `checkSocialEscapeDeparture` (required fields + schema +
 * `published`). Never add example dates or a placeholder departure.
 *
 * The Social Escape is gated behind `features.socialEscape` and is a separate
 * path — it never appears as a fourth package tier.
 */

import {
  checkSocialEscapeDeparture,
  type SocialEscapeDeparture,
} from "@/schemas/socialEscape";

/** Owner-supplied departures. */
export const socialEscapeDepartures: SocialEscapeDeparture[] = [];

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
