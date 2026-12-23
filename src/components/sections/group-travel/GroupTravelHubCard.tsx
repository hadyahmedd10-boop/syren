"use client";

import Image from "next/image";
import Link from "next/link";
import { track } from "@/lib/analytics";

type Props = {
  href: string;
  imageUrl: string;
  /** Decorative image alt is empty when the link already carries the name. */
  alt: string;
  title: string;
  dates: string;
  releaseLabel?: string;
  eventSlug: string;
  source: string;
};

/**
 * One departure card on the Group Travel Experience hub (§4.1). A client component purely
 * so the card can fire the `group_travel_card_click` GA4 event (§5.6); the
 * markup renders identically on the server.
 */
export default function GroupTravelHubCard({
  href,
  imageUrl,
  alt,
  title,
  dates,
  releaseLabel,
  eventSlug,
  source,
}: Props) {
  return (
    <Link
      href={href}
      onClick={() =>
        track("group_travel_card_click", {
          product_line: "group",
          source,
          event_slug: eventSlug,
        })
      }
      className="syren-card syren-card-hover group flex flex-col overflow-hidden"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface/40">
        <Image
          src={imageUrl}
          alt={alt}
          fill
          sizes="(max-width: 640px) 100vw, 50vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {releaseLabel && <span className="syren-badge absolute left-3 top-3">{releaseLabel}</span>}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-serif text-xl text-text-primary">{title}</h3>
        <p className="mt-1 text-sm text-text-secondary">{dates}</p>
        <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-text-secondary">
          Solo and couples, 18+
        </p>
        <span className="mt-auto pt-4 text-sm font-medium text-accent-gold-ink">
          View this event &rarr;
        </span>
      </div>
    </Link>
  );
}
