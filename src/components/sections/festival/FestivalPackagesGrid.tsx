"use client";

import { useState } from "react";
import FestivalPackageCard from "./FestivalPackageCard";
import type { FestivalPackage } from "@/data/festivalPackages";
import { track } from "@/lib/analytics";

type ShowOption = { value: string; label: string };

type Props = {
  packages: FestivalPackage[];
  /** Page the cards are rendered on, used for GA4 attribution. */
  page: string;
  /** Event slug, used for GA4 attribution. */
  eventSlug?: string;
  /**
   * The show nights a guest can choose between. When two or more are supplied a
   * toggle is rendered at the top of the Packages section; it drives the dates
   * shown on every card and every WhatsApp / enquiry message (§2.2). Events with
   * a single date, or a single range, pass anything shorter and get no toggle.
   */
  showOptions?: ShowOption[];
  showHeading?: string;
  showBody?: string;
};

/**
 * The package grid plus the show-night toggle. This is the only interactive part
 * of the Packages section: it owns the selected show night and passes it to each
 * `FestivalPackageCard`, so the whole row of cards follows the toggle together.
 */
export default function FestivalPackagesGrid({
  packages,
  page,
  eventSlug,
  showOptions,
  showHeading = "Which show night?",
  showBody,
}: Props) {
  const showToggle = Boolean(showOptions && showOptions.length > 1);
  const [selectedShowDate, setSelectedShowDate] = useState<string | undefined>(
    showToggle ? showOptions![0].value : undefined
  );

  return (
    <div>
      {showToggle && (
        <div className="mb-6 rounded-2xl border border-accent-gold/30 bg-surface/40 p-5">
          <p className="font-serif text-xl text-text-primary">{showHeading}</p>
          {showBody && <p className="mt-2 text-sm leading-relaxed text-text-secondary">{showBody}</p>}
          <div role="tablist" aria-label={showHeading} className="mt-4 flex flex-wrap gap-2">
            {showOptions!.map((option) => {
              const isActive = option.value === selectedShowDate;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setSelectedShowDate(option.value);
                    track("show_night_selected", {
                      event_slug: eventSlug,
                      product_line: "private",
                      date: option.value,
                    });
                  }}
                  className={
                    isActive
                      ? "syren-btn"
                      : "syren-btn-secondary"
                  }
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {packages.map((pkg) => (
          <FestivalPackageCard
            key={pkg.id}
            pkg={pkg}
            page={page}
            selectedShowDate={selectedShowDate}
          />
        ))}
      </div>
    </div>
  );
}
