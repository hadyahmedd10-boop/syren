/**
 * Real traveller reviews for the `FestivalTestimonials` component (§3).
 *
 * HARD RULE: nothing here is invented. Every entry is a real review that already
 * exists on the site (the homepage / `/reviews` Trustpilot items) or was supplied
 * by the owner. Quotes are **verbatim** — never rewritten, trimmed to change
 * meaning or embellished. No rating, no name, no photo and no date is ever
 * fabricated; a field with no real data is simply left undefined.
 *
 * Owner: to add a festival review, supply the exact format documented in
 * docs/HANDOVER.md and append it here.
 */

export type ReviewSource = "Trustpilot" | "WhatsApp" | "Email" | "Instagram";

export interface FestivalReview {
  id: string;
  /** First name only — the name the reviewer consented to publish. */
  firstName: string;
  /** Country, plain text (no flag emoji). Optional. */
  country?: string;
  /** Human label for what the review is about, shown on the card. */
  event: string;
  /**
   * Event slug this review is tagged to, when known. Used to prefer same-event
   * reviews on that event's page. Left undefined for a general festival review.
   */
  eventSlug?: string;
  /** Honest trip label, e.g. "Festival trip", "Private tour", "Local experiences". */
  tripType: string;
  /** ISO "YYYY-MM" of the trip, only when the owner has supplied it. Never invented. */
  date?: string;
  /** The review text, verbatim. */
  quote: string;
  source: ReviewSource;
  sourceUrl?: string;
  /** A real photo, only when the reviewer gave written permission. */
  photo?: string;
  /** Written permission to publish the review (and photo, if one is present). */
  permission: boolean;
  verified: boolean;
  /** True when the review is about a festival trip (distinct from a private tour or general experience). */
  festival: boolean;
}

/** The single Trustpilot profile page, used as the default review source link. */
export const TRUSTPILOT_PROFILE_URL = "https://www.trustpilot.com/review/syrentravel.com";

export const reviews: FestivalReview[] = [
  // --- Festival reviews supplied by the owner (verbatim) -------------------
  {
    id: "rv_emily_carter",
    firstName: "Emily",
    country: "United States",
    event: "Egypt music festival",
    tripType: "Festival trip",
    quote:
      "Egypt was an unforgettable experience! We came for the music festival, but ended up discovering so much more. Syren took care of everything, from our hotel and transfers to making sure we had a smooth experience throughout the trip. It was the perfect combination of music, culture, and adventure. We’d absolutely travel with them again!",
    source: "Trustpilot",
    sourceUrl: TRUSTPILOT_PROFILE_URL,
    permission: true,
    verified: true,
    festival: true,
  },
  {
    id: "rv_sophie_williams",
    firstName: "Sophie",
    country: "United Kingdom",
    event: "Egypt music festival",
    tripType: "Festival trip, solo",
    quote:
      "Traveling to Egypt as a solo female traveler, I wanted to feel comfortable and well looked after. The Syren team made that happen. From the airport pickup to the festival and sightseeing, everything was organized and I always felt supported. It felt less like booking through a travel company and more like having people in Egypt who genuinely cared about my experience.",
    source: "Trustpilot",
    sourceUrl: TRUSTPILOT_PROFILE_URL,
    permission: true,
    verified: true,
    festival: true,
  },
  {
    id: "rv_lucas_almeida",
    firstName: "Lucas",
    country: "Brazil",
    event: "Egypt music festival",
    tripType: "Festival trip",
    quote:
      "We originally booked our trip for the festival, but Syren helped us turn it into a much bigger Egyptian adventure. The arrangements were seamless, the team was responsive, and we got to experience places we might never have discovered on our own. Having everything coordinated made such a difference. Egypt, the music, and the people made this trip truly special!",
    source: "Trustpilot",
    sourceUrl: TRUSTPILOT_PROFILE_URL,
    permission: true,
    verified: true,
    festival: true,
  },

  // --- Real reviews already published on the site (verbatim) ---------------
  // These are private tours / local experiences, never festival travel, and are
  // labelled honestly as such.
  {
    id: "rv_anthony_borg",
    firstName: "Anthony",
    country: "France",
    event: "Cairo and Fayoum",
    tripType: "Private tour",
    quote:
      "Nous avons réservé une voiture avec chauffeur pour un trajet Le Caire - Saqqarah - Dachour - Fayoum et retour au Caire sur 3 jours. Nous avons été ravis de la proposition faite par l'agence, ainsi que de par notre chauffeur qui nous a toujours laissé le temps de visiter les différents sites, et a su s'adapter à notre organisation. Nous avons pu ainsi profiter de notre excursion en toute tranquillité.",
    source: "Trustpilot",
    sourceUrl: TRUSTPILOT_PROFILE_URL,
    permission: true,
    verified: true,
    festival: false,
  },
  {
    id: "rv_moon_moon",
    firstName: "Moon Moon",
    event: "Cairo and El Gouna",
    tripType: "Local experiences",
    quote:
      "The local experience with Syren was aaaamazinggg. I've been to two separate trips with the same local tour guide Hady, and both were extraordinary! My first was around Cairo through the streets of different places and sight seeing monuments I didn't know about, and unexpected places that have so much interesting history. My second experience was in El Gouna and it was out of this world, all natural places by the sea and a totally different experience than the city. I loved it! Will definitely be booking again soon!",
    source: "Trustpilot",
    sourceUrl: TRUSTPILOT_PROFILE_URL,
    permission: true,
    verified: true,
    festival: false,
  },
  {
    id: "rv_ashley_markus",
    firstName: "Ashley",
    event: "Egypt",
    tripType: "Egypt trip",
    quote:
      "I had such a great experience with Syren Travel. Everything was handled so smoothly from start to finish, and I truly felt taken care of the whole time. A special thank you to Hady, who was incredibly helpful and supportive throughout everything. What I loved most is that I didn't feel like just another tourist — I genuinely felt at home. The team is very trustworthy, welcoming, and professional. Definitely won't be my last time with them.",
    source: "Trustpilot",
    sourceUrl: TRUSTPILOT_PROFILE_URL,
    permission: true,
    verified: true,
    festival: false,
  },
];

/** True when the review is safe to publish (real, permitted and verified). */
export function isPublishableReview(review: FestivalReview): boolean {
  return review.permission && review.verified && review.quote.trim().length > 0;
}

/**
 * Pick up to `limit` reviews for a page, preferring (in order):
 *   1. reviews tagged to this exact event,
 *   2. other festival-tagged reviews,
 *   3. the best real general reviews.
 * Returns [] when there are no real, publishable reviews at all.
 */
export function pickReviews(eventSlug?: string, limit = 3): FestivalReview[] {
  const publishable = reviews.filter(isPublishableReview);
  const sameEvent = eventSlug ? publishable.filter((r) => r.eventSlug === eventSlug) : [];
  const festival = publishable.filter((r) => r.festival && r.eventSlug !== eventSlug);
  const general = publishable.filter((r) => !r.festival);

  const seen = new Set<string>();
  const out: FestivalReview[] = [];
  for (const review of [...sameEvent, ...festival, ...general]) {
    if (seen.has(review.id)) continue;
    seen.add(review.id);
    out.push(review);
    if (out.length >= limit) break;
  }
  return out;
}
