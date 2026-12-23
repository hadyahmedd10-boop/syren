"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

/**
 * Fires the `group_travel_view` GA4 event once per mount.
 *
 * Consent-gated: `track` is a safe no-op until analytics consent is granted, so
 * this renders nothing and never blocks the page.
 */
export default function GroupTravelView({ page }: { page: string }) {
  useEffect(() => {
    track("group_travel_view", { product_line: "group", source: page });
  }, [page]);
  return null;
}
