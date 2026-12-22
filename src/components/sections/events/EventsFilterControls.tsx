"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, X } from "lucide-react";

/** Derived category label. Qualifying events keep their own categories too. */
const PYRAMIDS_CATEGORY = "Events by the Pyramids";

const CATEGORY_PILLS = [
  "All",
  PYRAMIDS_CATEGORY,
  "Popular Events",
  "Music Festivals",
  "Art Exhibitions",
  "Cultural & Heritage",
] as const;

const DATE_PILLS = ["Upcoming", "This Month", "Next 3 Months", "All"] as const;

export type FilterState = {
  q: string;
  cat: string;
  date: string;
  past: boolean;
};

type Props = FilterState & { pyramidsCount: number };

/**
 * Filter controls for the /events catalogue.
 *
 * This is progressive enhancement only: the catalogue itself is rendered on the
 * server (see app/events/page.tsx), so the event names, dates and links are in
 * the HTML even with JavaScript disabled. Every control here is a real link or a
 * plain GET form, so it keeps working without JavaScript, and the state stays in
 * the URL (`q`, `cat`, `date`, `past`).
 */
function buildHref(current: FilterState, patch: Partial<FilterState>): string {
  const merged: FilterState = { ...current, ...patch };
  const params = new URLSearchParams();
  if (merged.q) params.set("q", merged.q);
  if (merged.cat && merged.cat !== "All") params.set("cat", merged.cat);
  if (merged.date && merged.date !== "Upcoming") params.set("date", merged.date);
  if (merged.past) params.set("past", "1");
  const qs = params.toString();
  return qs ? `/events?${qs}` : "/events";
}

export default function EventsFilterControls({
  q,
  cat,
  date,
  past,
  pyramidsCount,
}: Props) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const current: FilterState = { q, cat, date, past };

  const pillClass = (active: boolean) =>
    `rounded-full min-h-[40px] px-5 py-2 text-sm font-medium tracking-wide transition-all duration-200 ${
      active
        ? "bg-accent-gold/15 border border-accent-gold text-accent-gold-ink font-semibold"
        : "bg-transparent border border-border text-text-secondary hover:border-accent-gold/40 hover:text-accent-gold-ink"
    }`;

  const activeFilterCount =
    (q ? 1 : 0) + (cat !== "All" ? 1 : 0) + (date !== "Upcoming" ? 1 : 0);

  const panel = (
    <div
      className={`${
        filtersOpen ? "block" : "hidden"
      } md:block bg-surface-2 rounded-2xl p-4 max-md:rounded-b-none max-md:rounded-t-2xl max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-[80] max-md:max-h-[80dvh] max-md:overflow-y-auto max-md:shadow-2xl`}
      style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
    >
      <div className="mb-4 flex items-center justify-between md:hidden">
        <span className="text-sm font-medium text-text-primary">Filters</span>
        <Link
          href={buildHref(current, {})}
          aria-label="Close filters"
          onClick={() => setFiltersOpen(false)}
          className="rounded-lg p-2 text-text-secondary hover:text-text-primary"
        >
          <X size={18} aria-hidden />
        </Link>
      </div>

      <form action="/events" method="get" className="max-w-2xl mx-auto relative mb-4 pb-4 border-b border-border">
        {cat !== "All" && <input type="hidden" name="cat" value={cat} />}
        {date !== "Upcoming" && <input type="hidden" name="date" value={date} />}
        {past && <input type="hidden" name="past" value="1" />}
        <Search
          className="pointer-events-none absolute left-4 top-[1.15rem] text-accent-gold-ink/50"
          size={18}
          aria-hidden
        />
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search events"
          aria-label="Search events"
          className="w-full h-12 rounded-full bg-surface backdrop-blur-sm border border-border focus:border-accent-gold/60 text-text-primary placeholder:text-text-secondary pl-12 pr-12 outline-none focus:shadow-[0_0_0_1px_rgba(201,168,76,0.3)]"
        />
        <button
          type="submit"
          className="absolute right-3 top-[0.6rem] min-h-[36px] rounded-full bg-accent-gold/15 px-3 text-xs font-semibold text-accent-gold-ink"
        >
          Search
        </button>
      </form>

      {q && (
        <div className="mx-auto mb-4 max-w-2xl text-right text-xs">
          <Link
            href={buildHref(current, { q: "" })}
            className="text-accent-gold-ink underline underline-offset-2"
          >
            Clear search
          </Link>
        </div>
      )}

      <div className="mb-2 text-[10px] tracking-[0.2em] text-text-secondary">CATEGORY</div>
      <div className="flex gap-2 overflow-x-auto whitespace-nowrap scrollbar-hide [-ms-overflow-style:none] [scrollbar-width:none]">
        {CATEGORY_PILLS.map((c) => (
          <Link key={c} href={buildHref(current, { cat: c })} className={pillClass(cat === c)}>
            {c === PYRAMIDS_CATEGORY ? `${PYRAMIDS_CATEGORY} (${pyramidsCount})` : c}
          </Link>
        ))}
      </div>

      <div className="mt-4 mb-2 text-[10px] tracking-[0.2em] text-text-secondary">DATE</div>
      <div className="flex gap-2 overflow-x-auto whitespace-nowrap scrollbar-hide [-ms-overflow-style:none] [scrollbar-width:none]">
        {DATE_PILLS.map((d) => (
          <Link key={d} href={buildHref(current, { date: d })} className={pillClass(date === d)}>
            {d}
          </Link>
        ))}
      </div>

      {activeFilterCount > 0 && (
        <div className="mt-4 text-right text-xs">
          <Link
            href={buildHref(current, { q: "", cat: "All", date: "Upcoming" })}
            className="text-accent-gold-ink underline underline-offset-2"
          >
            Clear all filters
          </Link>
        </div>
      )}
    </div>
  );

  return (
    <>
      <div className="mb-6 md:hidden">
        <button
          type="button"
          onClick={() => setFiltersOpen(true)}
          className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm text-text-primary"
        >
          <SlidersHorizontal size={16} className="text-accent-gold-ink" aria-hidden />
          Filters
          {activeFilterCount > 0 && (
            <span className="ml-1 rounded-full bg-accent-gold px-2 py-0.5 text-xs font-bold text-black">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {filtersOpen && (
        <div
          className="md:hidden fixed inset-0 z-[70] bg-black/70"
          aria-hidden
          onClick={() => setFiltersOpen(false)}
        />
      )}

      {panel}
    </>
  );
}
