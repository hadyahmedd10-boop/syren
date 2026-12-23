"use client";

import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/config/whatsapp";
import { track } from "@/lib/analytics";

type Props = {
  /** Event name used to prefill the WhatsApp message. */
  eventTitle: string;
  /** Human-readable show dates. */
  dates: string;
  /** Page path for analytics attribution. */
  page: string;
};

/**
 * Mobile-only sticky bar for a Group Travel Experience departure. It scrolls into view
 * only after the hero, so it never covers the first screen, and it stays clear
 * of the floating WhatsApp button (which floats above it). "Enquire on
 * WhatsApp" opens the prefilled concierge message; "Customise" jumps to the
 * on-page customise block.
 */
export default function GroupTravelStickyBar({ eventTitle, dates, page }: Props) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const enquireHref = buildWhatsAppUrl({
    intent: "Group Travel Experience",
    event: eventTitle,
    dates,
    productLine: "group",
  });

  return (
    <div
      className={`on-dark fixed inset-x-0 bottom-0 z-40 border-t border-accent-gold/30 bg-black/90 backdrop-blur-md transition-transform duration-300 md:hidden ${
        show ? "translate-y-0" : "translate-y-full"
      }`}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-hidden={!show}
    >
      <div className="flex items-center gap-3 px-4 py-3">
        <a
          href="#customise"
          className="syren-btn-secondary flex-1 justify-center text-sm"
          onClick={() => track("group_travel_customise_click", { source: page })}
        >
          Customise
        </a>
        <a
          href={enquireHref}
          target="_blank"
          rel="noopener noreferrer"
          className="syren-btn flex flex-[1.4] items-center justify-center gap-2 text-sm"
          onClick={() => track("whatsapp_click", { source: page, product_line: "group" })}
        >
          <MessageCircle size={18} aria-hidden />
          Enquire on WhatsApp
        </a>
      </div>
    </div>
  );
}
