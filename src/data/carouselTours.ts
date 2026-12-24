/**
 * Best-fit tours for a Cairo or Giza festival stay.
 *
 * Chosen from the existing excursion catalogue by data tags only (city /
 * destination), never by a hard-coded list, so the rail always reflects the
 * real tour data behind /excursions and /experiences. Rating and review counts
 * are never invented — the excursion data carries none.
 */

import type { Excursion } from "@/types/excursion";
import { excursions } from "./excursions";

/** The cities a festival stay is based in. */
const FESTIVAL_STAY_CITIES = ["cairo", "giza"] as const;

function tagsOf(excursion: Excursion): string[] {
  return [excursion.city, excursion.destinationSlug, ...(excursion.cities ?? [])]
    .filter((value): value is string => Boolean(value))
    .map((value) => value.toLowerCase());
}

/** True when the tour is based in, or departs from, Cairo or Giza. */
export function isCairoGizaFestivalTour(excursion: Excursion): boolean {
  const tags = tagsOf(excursion);
  return tags.some((tag) => FESTIVAL_STAY_CITIES.some((city) => tag.includes(city)));
}

/** Every Cairo / Giza festival-stay tour, in catalogue order. */
export function getExperiencesCarouselTours(): Excursion[] {
  return excursions.filter(isCairoGizaFestivalTour);
}
