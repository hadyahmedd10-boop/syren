"use client";

import { useState } from "react";
import ItineraryAccordion from "@/components/ui/ItineraryAccordion";
import type { FestivalPackage } from "@/data/festivalPackages";
import { PACKAGE_OPTIONAL_EXPERIENCES_LINE } from "@/data/festivalPackages";
import { trackFestivalPackageSelect, trackItineraryToggle } from "@/lib/track";

type Props = {
  packages: FestivalPackage[];
  /** Page the itinerary is rendered on, used for analytics attribution. */
  page: string;
};

/**
 * Day-by-day itinerary with one tab per tier. The Full Experience has no fixed
 * itinerary, so it is filtered out. Optional days are badged "Optional" and
 * confirmed guided days "Included". Region "other" itineraries carry the
 * optional-experiences note.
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
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 md:mx-0 md:px-0"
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

      <ItineraryAccordion
        key={active.id}
        title={`${active.name} — ${active.lengthLabel}`}
        subtitle="Day by day"
        items={active.itinerary.map((day) => ({
          id: `${active.id}-day-${day.day}`,
          day: day.day,
          title: day.title,
          description: day.description,
          tag: day.badge,
          images: day.images?.map((image) => image.url),
        }))}
        onToggle={(info) =>
          trackItineraryToggle({
            page,
            packageId: active.id,
            tier: active.tier,
            day: info.day ?? info.index + 1,
            open: info.open,
          })
        }
      />

      {showOptionalLine && (
        <p className="text-center text-sm text-text-secondary">
          {PACKAGE_OPTIONAL_EXPERIENCES_LINE}
        </p>
      )}
    </div>
  );
}
