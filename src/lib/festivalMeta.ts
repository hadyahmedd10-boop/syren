import type { StaticImageData } from "next/image";
import { EVENT_IMAGES } from "@/lib/images";
import { events, type Event } from "@/data/events";

const FALLBACK = "/images/hero/luxury.jpg";

/** Image overrides for events whose package should use a specific photo. */
export const FESTIVAL_IMAGE_BY_EVENT_SLUG: Record<string, StaticImageData | string> = {
  "anyma-pyramids": EVENT_IMAGES["anyma-pyramids"] ?? FALLBACK,
  "zamna-giza-10th-anniversary": EVENT_IMAGES["zamna-giza"] ?? FALLBACK,
  // No dedicated Starlight photo yet — use the brand fallback rather than the
  // Exit Festival image, so each event's og:image stays unique.
  "starlight-festival-2027": FALLBACK,
};

/**
 * Image for a festival package card. Uses an explicit override when one exists,
 * otherwise the event's own hero photo, so every package shows its event image.
 */
export function getFestivalImage(eventSlug: string): StaticImageData | string {
  const override = FESTIVAL_IMAGE_BY_EVENT_SLUG[eventSlug];
  if (override) return override;
  const event = events.find((e) => e.slug === eventSlug);
  return event ? getEventImage(event) : FALLBACK;
}

/** og:image / twitter:image need a plain string path. */
export function getFestivalImageUrl(eventSlug: string): string {
  const img = getFestivalImage(eventSlug);
  return typeof img === "string" ? img : img.src;
}

/**
 * Optional DISTINCT image per package tier.
 *
 * A tier image is used only when the owner supplies a real, tier-specific photo
 * here. When none is supplied the card falls back to the EVENT image (§2.4), so
 * every package card still carries a real photo of that event — never stock or
 * AI imagery. Tier-specific crops and a subtle tier-tinted scrim (applied by the
 * card) keep the three cards from reading as a duplicate.
 */
const FESTIVAL_TIER_IMAGE_BY_EVENT_SLUG: Record<string, Partial<Record<string, string>>> = {};

export function getFestivalTierImage(eventSlug: string, tier: string): string | null {
  return FESTIVAL_TIER_IMAGE_BY_EVENT_SLUG[eventSlug]?.[tier] ?? getFestivalImageUrl(eventSlug);
}

/** Image for a generated festival page — the event's own hero, with a fallback. */
export function getEventImage(event: Event): StaticImageData | string {
  return event.heroImage ?? EVENT_IMAGES[event.slug] ?? FALLBACK;
}

export function getEventImageUrl(event: Event): string {
  const img = getEventImage(event);
  return typeof img === "string" ? img : img.src;
}

/**
 * events.ts holds a few obvious `tickets.example.com` placeholders. Never render
 * those as if they were official ticket links.
 */
export function safeTicketUrl(ticketUrl?: string | null): string | null {
  if (!ticketUrl) return null;
  if (ticketUrl.includes("example.com")) return null;
  // "To be announced" placeholders are not real ticket links.
  if (/\/tba\/?$/i.test(ticketUrl)) return null;
  return ticketUrl;
}

/**
 * Official event pages, confirmed by the owner. Used wherever the event page
 * links to the organisers (e.g. "official site" for tickets). Events without a
 * confirmed URL are simply omitted — never guess a link.
 */
export const OFFICIAL_EVENT_URLS: Record<string, string> = {
  "anyma-pyramids": "https://www.anyma.com/giza",
  "zamna-giza-10th-anniversary":
    "https://www.zamnafestival.com/index.php/events/zamna-giza-2027",
};

export function getOfficialEventUrl(eventSlug: string): string | null {
  return OFFICIAL_EVENT_URLS[eventSlug] ?? null;
}
