"use client";

import Link from "next/link";
import { Compass, Sparkles, Users } from "lucide-react";
import { features } from "@/config/features";
import { buildWhatsAppUrl } from "@/config/whatsapp";
import { track } from "@/lib/analytics";

type Props = {
  /** Event name for the context-aware WhatsApp message. */
  eventTitle?: string;
  /** Formatted dates for the context-aware WhatsApp message. */
  eventDates?: string;
  /** Event slug for analytics attribution, e.g. "anyma-pyramids". */
  eventSlug?: string;
  /** Where the "Private trip" card leads. Defaults to the on-page packages. */
  privateHref?: string;
  className?: string;
  /** Page path used for analytics attribution. */
  page?: string;
};

/**
 * "Choose Your Way to Experience Egypt" — the single path chooser used on the
 * /events hub and on every event travel page.
 *
 * Group Travel Experience card appears only when `features.groupTravel` is on, so a
 * public page never advertises a path that is not yet live. Nothing here invents
 * prices, dates or availability.
 */
export default function PathChooser({
  eventTitle,
  eventDates,
  eventSlug,
  privateHref = "#packages",
  className = "",
  page = "path_chooser",
}: Props) {
  const customHref = buildWhatsAppUrl({
    intent: "a fully custom trip",
    event: eventTitle,
    dates: eventDates,
    productLine: "custom",
  });

  const paths = [
    {
      id: "private",
      icon: Compass,
      title: "Private trip",
      badge: undefined as string | undefined,
      body: "Your own dates and your own party, with Essentials, Signature or Egypt, the full experience.",
      href: privateHref,
      external: false,
      cta: "See the packages",
    },
    ...(features.groupTravel
      ? [
          {
            id: "group",
            icon: Users,
            title: "Travel Together — Group Travel Experience",
            badge: "Second Release" as string | undefined,
            body: "Solo travellers and couples who would like company around the show — a small-group departure with our team on the ground.",
            href: eventSlug ? `/group-travel-experience/${eventSlug}` : "/group-travel-experience",
            external: false,
            cta: "Explore the Group Travel Experience",
          },
        ]
      : []),
    {
      id: "custom",
      icon: Sparkles,
      title: "Fully custom",
      badge: undefined as string | undefined,
      body: "Tell us how you like to travel and we will design the trip around you.",
      href: customHref,
      external: true,
      cta: "Design it on WhatsApp",
    },
  ];

  return (
    <section className={`section border-t border-border ${className}`}>
      <div className="container-x mx-auto max-w-7xl">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-accent-gold-ink">Choose your way</p>
          <h2 className="mt-2 font-serif text-2xl md:text-3xl text-text-primary">
            Choose Your Way to Experience Egypt
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-text-secondary">
            Every traveller is different. Pick the path that fits, and your concierge confirms the
            details in writing before any payment.
          </p>
        </div>

        <div
          className={`mt-8 grid grid-cols-1 gap-6 ${
            paths.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"
          }`}
        >
          {paths.map((path) => {
            const Icon = path.icon;
            const inner = (
              <>
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-accent-gold/40 bg-accent-gold/10">
                    <Icon size={20} className="text-accent-gold-ink" aria-hidden />
                  </div>
                  {path.badge && (
                    <span className="inline-flex items-center rounded-full border border-accent-gold/40 bg-accent-gold/10 px-3 py-1 text-[10px] uppercase tracking-wider text-accent-gold-ink">
                      {path.badge}
                    </span>
                  )}
                </div>
                <h3 className="mt-4 font-serif text-xl text-text-primary">{path.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-text-secondary">
                  {path.body}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent-gold-ink">
                  {path.cta} &rarr;
                </span>
              </>
            );

            const classes =
              "syren-card syren-card-hover flex h-full flex-col p-6 text-left transition-all duration-300 hover:-translate-y-1";

            return path.external ? (
              <a
                key={path.id}
                href={path.href}
                target="_blank"
                rel="noopener noreferrer"
                className={classes}
                onClick={() => {
                  track("path_choose", {
                    path: path.id,
                    product_line: path.id,
                    source: page,
                    event_slug: eventSlug,
                  });
                  if (path.id === "group") {
                    track("group_travel_card_click", {
                      product_line: "group",
                      source: page,
                      event_slug: eventSlug,
                    });
                  }
                }}
              >
                {inner}
              </a>
            ) : (
              <Link
                key={path.id}
                href={path.href}
                className={classes}
                onClick={() => {
                  track("path_choose", {
                    path: path.id,
                    product_line: path.id,
                    source: page,
                    event_slug: eventSlug,
                  });
                  if (path.id === "group") {
                    track("group_travel_card_click", {
                      product_line: "group",
                      source: page,
                      event_slug: eventSlug,
                    });
                  }
                }}
              >
                {inner}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
