"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { waLink } from "@/config/whatsapp";
import { track } from "@/lib/analytics";

type Props = {
  /** In-page anchor for the primary button (e.g. "#packages"). */
  bookHref: string;
  bookLabel?: string;
  /** Event name used to prefill the WhatsApp message. */
  eventTitle?: string;
  /** Page path for analytics. */
  page?: string;
};

/**
 * Mobile-only sticky action bar. It scrolls into view only after the hero, so it
 * never covers the first screen, and it stays clear of the floating WhatsApp
 * button (which sits above it). Booking always goes to the on-page packages,
 * never straight to WhatsApp; the secondary link is the only WhatsApp opener.
 */
export default function StickyActionBar({
  bookHref,
  bookLabel = "Book travel package",
  eventTitle,
  page = "sticky_bar",
}: Props) {
  const [show, setShow] = useState(false);
  const message = eventTitle
    ? `Hi Syren — I'd like to start planning the ${eventTitle} travel package.`
    : "Hi Syren — I'd like to start planning a festival travel package in Egypt.";

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={`on-dark md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-accent-gold/30 bg-black/90 backdrop-blur-md transition-transform duration-300 ${
        show ? "translate-y-0" : "translate-y-full"
      }`}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-hidden={!show}
    >
      <div className="flex items-center gap-3 px-4 py-3">
        <Link
          href={bookHref}
          className="syren-btn flex-1 justify-center text-sm"
          onClick={() => track("package_cta_click", { source: page })}
        >
          {bookLabel}
        </Link>
        <a
          href={waLink(message)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Ask on WhatsApp"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-accent-gold/40 text-accent-gold-ink"
          onClick={() => track("whatsapp_click", { source: page })}
        >
          <MessageCircle size={20} aria-hidden />
        </a>
      </div>
    </div>
  );
}
