"use client";

import { useEffect } from "react";
import { trackFestivalEvent } from "@/lib/track";

type Props = {
  /** Page path the visitor landed on, e.g. "/anyma-egypt-2027". */
  page: string;
  /** Optional festival event slug when the page is tied to one event. */
  festival?: string;
};

/**
 * Fires a consent-gated `festival_view` for festival and guide landing pages.
 *
 * GA4 records the landing page view from its initial `config`, but App Router
 * client-side navigations are not captured automatically, so festival pages
 * record their own view event with page and festival attribution. No personal
 * data is sent — only the page path and, when relevant, the event slug.
 */
export default function FestivalViewTracking({ page, festival }: Props) {
  useEffect(() => {
    trackFestivalEvent("festival_view", { page, festival });
  }, [page, festival]);

  return null;
}
