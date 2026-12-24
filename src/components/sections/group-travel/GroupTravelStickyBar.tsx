"use client";

import { useEffect, useState } from "react";
import { track } from "@/lib/analytics";

type Props = {
  /** Page path for analytics attribution. */
  page: string;
};

/**
 * Mobile-only sticky bar for a Group Travel Experience departure. It scrolls into
 * view only after the hero, so it never covers the first screen, and it stays
 * clear of the floating WhatsApp button (which floats above it). "Plan my trip"
 * jumps to the on-page enquiry form — every call to action opens the form.
 */
export default function GroupTravelStickyBar({ page }: Props) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
          className="syren-btn flex-1 justify-center text-sm"
          onClick={() => track("group_travel_customise_click", { source: page, product_line: "group" })}
        >
          Plan my trip
        </a>
      </div>
    </div>
  );
}
