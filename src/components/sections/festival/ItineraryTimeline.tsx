"use client";

import { cn } from "@/lib/utils";
import { ITINERARY_ILLUSTRATIVE_BANNER } from "@/schemas/itinerary";

export type TimelineDay = {
  day: number;
  title: string;
  description: string;
  badge?: string;
  /** Individual, properly punctuated bullets for the day, each on its own line. */
  items?: string[];
  /** Day photos, in display order. The block is hidden when there are none. */
  images?: { url: string; alt?: string }[];
};

type Props = {
  days: TimelineDay[];
  /** Show the honest "illustrative" banner above the timeline. */
  illustrative?: boolean;
  className?: string;
};

/**
 * Vertical day-by-day timeline used on the event travel pages.
 *
 * The day list is always visible (no collapse): a gold rail runs down the left
 * with a numbered node per day. Day photos are hidden entirely when a day has
 * no photo, so the page never shows an empty image slot or a "coming soon"
 * placeholder. Unverified itineraries carry the illustrative banner.
 */
export default function ItineraryTimeline({ days, illustrative = false, className = "" }: Props) {
  if (days.length === 0) return null;

  return (
    <div className={className}>
      {illustrative && (
        <p className="mb-6 rounded-xl border border-accent-gold/30 bg-accent-gold/5 px-4 py-3 text-sm text-text-secondary">
          {ITINERARY_ILLUSTRATIVE_BANNER}
        </p>
      )}

      <ol className="relative m-0 list-none space-y-6 border-l border-border pl-6 sm:pl-8">
        {days.map((day) => {
          const gallery = day.images?.filter((image) => image.url) ?? [];
          const isIncluded = day.badge?.toLowerCase() === "included";

          return (
            <li key={`day-${day.day}`} className="relative">
              {/* Node */}
              <span
                aria-hidden
                className="absolute -left-[calc(1.5rem+1px)] top-1 flex h-8 w-8 items-center justify-center rounded-full border border-accent-gold/50 bg-background font-serif text-sm text-accent-gold-ink sm:-left-[calc(2rem+1px)]"
              >
                {String(day.day).padStart(2, "0")}
              </span>

              <div className="rounded-2xl border border-border bg-surface/30 p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="font-serif text-lg text-text-primary">{day.title}</h3>
                  {day.badge && (
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full border px-3 py-1 text-[10px] font-sans uppercase tracking-wider",
                        isIncluded
                          ? "border-accent-gold/40 bg-accent-gold/10 text-accent-gold-ink"
                          : "border-border text-text-secondary"
                      )}
                    >
                      {day.badge}
                    </span>
                  )}
                </div>

                <p className="mt-2 text-sm leading-relaxed text-text-secondary">{day.description}</p>

                {day.items && day.items.length > 0 && (
                  <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-text-secondary marker:text-accent-gold-ink">
                    {day.items.map((item, index) => (
                      <li key={`${day.day}-item-${index}`}>{item}</li>
                    ))}
                  </ul>
                )}

                {gallery.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {gallery.map((image, index) => (
                      <img
                        key={`${image.url}-${index}`}
                        src={image.url}
                        alt={image.alt ?? day.title}
                        loading="lazy"
                        className="aspect-[4/3] w-full rounded-lg object-cover"
                        onError={(event) => {
                          const el = event.currentTarget as HTMLImageElement;
                          el.style.display = "none";
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
