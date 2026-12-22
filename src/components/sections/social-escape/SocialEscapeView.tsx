"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

/**
 * Fires the `social_escape_view` GA4 event once per mount.
 *
 * Consent-gated: `track` is a safe no-op until analytics consent is granted, so
 * this renders nothing and never blocks the page.
 */
export default function SocialEscapeView({ page }: { page: string }) {
  useEffect(() => {
    track("social_escape_view", { product_line: "social", source: page });
  }, [page]);
  return null;
}
