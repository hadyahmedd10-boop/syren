"use client";

import { useEffect } from "react";
import { trackSiteEvent } from "@/lib/site-events";
import { track } from "@/lib/analytics";

/**
 * Records an anonymous `whatsapp_click` for every link to wa.me, so the counter
 * works across the whole site without editing each button. The first-party
 * counter needs no consent; the GA4 mirror is a consent-gated no-op until
 * analytics cookies are accepted (see src/lib/analytics.ts).
 */
export default function SiteEvents() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const link = target?.closest?.('a[href*="wa.me/"]') as HTMLAnchorElement | null;
      if (!link) return;
      trackSiteEvent("whatsapp_click");
      track("whatsapp_click", {
        link_url: link.href,
        page_path: window.location.pathname,
      });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
