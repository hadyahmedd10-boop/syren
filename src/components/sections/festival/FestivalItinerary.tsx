"use client";

import { useState } from "react";
import ItineraryTimeline from "./ItineraryTimeline";
import type { FestivalPackage } from "@/data/festivalPackages";
import { PACKAGE_OPTIONAL_EXPERIENCES_LINE } from "@/data/festivalPackages";
import { trackFestivalPackageSelect } from "@/lib/track";

type Props = {
  packages: FestivalPackage[];
  /** Page the itinerary is rendered on, used for analytics attribution. */
  page: string;
};

/**
 * Day-by-day itinerary with one tab per tier, rendered as a vertical timeline.
 * The Full Experience has no fixed itinerary, so it is filtered out. Optional
 * days are badged "Optional", confirmed guided days "Included". Region "other"
 * itineraries carry the optional-experiences note. The itinerary is illustrative
 * until the owner confirms a final plan, so the honest banner is always shown.
 */
export default function FestivalItinerary({ packages, page }: Props) {
  const withItinerary = packages.filter((pkg) => pkg.itinerary.length > 0);
  const [activeId, setActiveId] = useState(withItinerary[0]?.id ?? "");

  if (withItinerary.length === 0) return null;

  const active =
    withItinerary.find((pkg) => pkg.id === activeId) ?? withItinerary[0];
  const showOptionalLine = withItinerary.some((pkg) => pkg.region === "other");

  return (
    <div>
      {withItinerary.length > 1 && (
        <div
          role="tablist"
          aria-label="Choose a package itinerary"
          className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 md:mx-0 md:px-0"
        >
          {withItinerary.map((pkg) => {
            const isActive = pkg.id === active.id;
            return (
              <button
                key={pkg.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveId(pkg.id);
                  if (!isActive) {
                    trackFestivalPackageSelect({
                      page,
                      packageId: pkg.id,
                      tier: pkg.tier,
                      festival: pkg.eventSlug,
                    });
                  }
                }}
                className={`min-h-[44px] shrink-0 rounded-full border px-4 text-sm transition-colors ${
                  isActive
                    ? "border-accent-gold bg-accent-gold/15 text-accent-gold-ink"
                    : "border-border text-text-secondary hover:border-accent-gold/50"
                }`}
              >
                {pkg.name}
              </button>
            );
          })}
        </div>
      )}

      <p className="mb-4 text-sm text-text-secondary">
        {active.name} — {active.lengthLabel}
      </p>

      <ItineraryTimeline
        key={active.id}
        illustrative={!active.itineraryVerified}
        days={active.itinerary.map((day) => ({
          day: day.day,
          title: day.title,
          description: day.description,
          badge: day.badge,
          items: day.items,
          images: day.images?.map((image) => ({ url: image.url, alt: image.alt })),
        }))}
      />

      {showOptionalLine && (
        <p className="mt-6 text-center text-sm text-text-secondary">
          {PACKAGE_OPTIONAL_EXPERIENCES_LINE}
        </p>
      )}
    </div>
  );
}
