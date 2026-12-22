"use client";

/**
 * Anonymous first-party event counters.
 *
 * These fire without consent: they store no cookie, no IP address and no user
 * id. Each call writes one row to the Supabase `site_events` table through
 * /api/events, which reads the visitor's coarse country from Vercel's
 * `x-vercel-ip-country` header on the server. Safe no-op on the server, and it
 * never throws or breaks the UI.
 */

export type SiteEventName =
  | "whatsapp_click"
  | "waitlist_submit"
  | "booking_form_submit"
  | "form_open"
  | "form_step_2"
  | "form_step_3"
  | "form_submit"
  | "whatsapp_handoff";

export function trackSiteEvent(
  eventName: SiteEventName,
  pagePath?: string,
  productLine?: string
): void {
  if (typeof window === "undefined") return;
  try {
    const payload = JSON.stringify({
      event_name: eventName,
      page_path: pagePath ?? window.location.pathname,
      product_line: productLine,
    });
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      navigator.sendBeacon("/api/events", new Blob([payload], { type: "application/json" }));
      return;
    }
    void fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    });
  } catch {
    // Never let a counter break the UI.
  }
}
