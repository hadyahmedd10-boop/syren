import { Event } from "@/data/events";

export function isEventUpcoming(event: Event): boolean {
  if (!event.date) return true;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Handle date ranges like "2026-05-07" or display dates
  // Always use the ISO date field for comparison
  const eventDate = new Date(event.date);

  // For multi-day events, try to extract end date from displayDate
  let endDate = new Date(eventDate);
  if (event.displayDate) {
    // Parse displayDate to find end date
    // Formats: "April 24–25, 2026", "October 8-11, 2026", "April–June, 2026"
    const rangeMatch = event.displayDate.match(/(\d{1,2})[-–](\d{1,2})/);
    if (rangeMatch) {
      const endDay = parseInt(rangeMatch[2], 10);
      const month = eventDate.getMonth();
      const year = eventDate.getFullYear();
      endDate = new Date(year, month, endDay);
    }
  }

  // Set end of day for comparison
  endDate.setHours(23, 59, 59, 999);

  return endDate >= today;
}

export function getUpcomingEvents(events: Event[]): Event[] {
  return events.filter(isEventUpcoming);
}

export function getPastEvents(events: Event[]): Event[] {
  return events.filter((event) => !isEventUpcoming(event));
}

export function getFeaturedUpcomingEvents(events: Event[]): Event[] {
  return events
    .filter((e) => isEventUpcoming(e) && e.isFeatured)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

export function getUpcomingEventsByCategory(
  events: Event[],
  category: string
): Event[] {
  return events.filter(
    (e) => isEventUpcoming(e) && e.category === category
  );
}

/**
 * Place text that marks an event as held at the Pyramids of Giza. Kept here so
 * the derived "Events by the Pyramids" category has a single definition.
 */
const PYRAMIDS_PLACE_KEYWORDS = ["giza", "pyramid"] as const;

/**
 * Derived "Events by the Pyramids" category. An event qualifies when its city
 * OR its location/venue mentions "Giza" or "Pyramid" (case-insensitive), so new
 * Giza events appear automatically without maintaining a separate list. An event
 * that qualifies still keeps its own category or categories.
 */
export function isPyramidsEvent(event: Event): boolean {
  const place = `${event.city ?? ""} ${event.location ?? ""}`.toLowerCase();
  return PYRAMIDS_PLACE_KEYWORDS.some((keyword) => place.includes(keyword));
}

/** Upcoming events held at (or beside) the Pyramids of Giza, earliest first. */
export function getUpcomingPyramidsEvents(events: Event[]): Event[] {
  return events
    .filter((event) => isEventUpcoming(event) && isPyramidsEvent(event))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}
