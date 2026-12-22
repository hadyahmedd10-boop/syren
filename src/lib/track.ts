"use client";
import posthog from "posthog-js";
import { analyticsAllowed } from "@/lib/consent";
import { track } from "@/lib/analytics";

/**
 * PostHog capture. Consent gated: it is a safe no-op until the visitor accepts
 * analytics cookies (which is also when PostHog is initialised).
 */
export function trackCta(event: string, props?: Record<string, unknown>) {
  if (!analyticsAllowed() || !posthog.__loaded) return;
  try {
    posthog.capture(event, props);
  } catch {
    // no-op
  }
}

type FestivalEventProps = {
  /** Page the event fired from, e.g. "/anyma-egypt-2027". */
  page: string;
  /** Package id from src/data/festivalPackages.ts, when relevant. */
  packageId?: string;
  /** Event slug for attribution, e.g. "anyma-pyramids". Falls back to `festival`. */
  eventSlug?: string;
  /** Product line this interaction belongs to. Festival pages are "private". */
  productLine?: "private" | "social" | "custom";
  /** Extra GA4 params (festival, tier, ...). */
  [key: string]: string | number | boolean | undefined;
};

/**
 * GA4 + PostHog event used by the festival travel pages.
 *
 * Every festival event is normalised so it always carries `product_line` and,
 * when the page is tied to one event, `event_slug`, so analytics can be sliced
 * by product line and by event without touching each call site. GA4 and PostHog
 * each receive the same payload exactly once per call.
 */
export function trackFestivalEvent(eventName: string, props: FestivalEventProps) {
  const { eventSlug, productLine = "private", ...rest } = props;
  const slug = eventSlug ?? (typeof rest.festival === "string" ? rest.festival : undefined);
  const payload: Record<string, string | number | boolean | undefined> = {
    ...rest,
    product_line: productLine,
  };
  if (slug) payload.event_slug = slug;
  track(eventName, payload);
  trackCta(eventName, payload);
}

export function trackFestivalPackageView(props: FestivalEventProps) {
  trackFestivalEvent("festival_package_view", props);
}

/**
 * A traveller opened a tier's itinerary (switched the itinerary tab). Distinct
 * from the passive card view: this is active engagement with one package.
 */
export function trackFestivalPackageSelect(props: FestivalEventProps) {
  trackFestivalEvent("festival_package_select", props);
}

/**
 * Itinerary accordion engagement — a day was expanded or collapsed. No personal
 * data is sent, only the page, package, day number and open/closed state.
 */
export function trackItineraryToggle(props: FestivalEventProps) {
  trackFestivalEvent("itinerary_toggle", props);
}

export function trackWaitlistOpen(props: FestivalEventProps) {
  trackFestivalEvent("waitlist_open", props);
}

export function trackWaitlistSubmit(props: FestivalEventProps) {
  trackFestivalEvent("waitlist_submit", props);
}

/**
 * WhatsApp click from a bespoke festival page.
 *
 * The GA4 `whatsapp_click` event is fired centrally by the global SiteEvents
 * listener (it covers every wa.me link on the site), so here we only mirror the
 * click into PostHog with the festival/page attribution.
 */
export function trackWhatsappClick(props: FestivalEventProps) {
  trackCta("whatsapp_click", props);
}
