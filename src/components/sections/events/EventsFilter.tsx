"use client";
import { useCallback, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Compass, Search, SlidersHorizontal, X } from "lucide-react";
import EventCard from "@/components/sections/events/EventCard";
import { events } from "@/data/events";
import FeaturedEvent from "@/components/sections/events/FeaturedEvent";
import {
  getUpcomingEvents,
  getFeaturedUpcomingEvents,
  getPastEvents,
  isPyramidsEvent,
} from "@/lib/eventUtils";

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

function parseStartDate(date: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
  const cleaned = date.replace(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s+/i, "").trim();
  const map: Record<string, string> = { january: "01", february: "02", march: "03", april: "04", may: "05", june: "06", july: "07", august: "08", september: "09", october: "10", november: "11", december: "12" };
  const mdy = cleaned.match(/^([A-Za-z]+)\s+(\d{1,2})(?:-(\d{1,2}))?,\s*(\d{4})$/);
  if (mdy) {
    const m = map[mdy[1].toLowerCase()];
    const d = String(mdy[2]).padStart(2, "0");
    const y = mdy[4];
    return `${y}-${m}-${d}`;
  }
  const dmy = cleaned.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
  if (dmy) {
    const d = String(dmy[1]).padStart(2, "0");
    const m = map[dmy[2].toLowerCase()];
    const y = dmy[3];
    return `${y}-${m}-${d}`;
  }
  return date;
}

export default function EventsFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Filter state lives in the URL so a filtered view is shareable and survives
  // a reload or the back button. `q` = search, `cat` = category, `date` = window.
  const query = searchParams.get("q") ?? "";
  const category = searchParams.get("cat") ?? "All";
  const dateFilter = searchParams.get("date") ?? "Upcoming";
  const showPastEvents = searchParams.get("past") === "1";
  const [filtersOpen, setFiltersOpen] = useState(false);

  const update = useCallback(
    (patch: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        const isDefault =
          (key === "cat" && value === "All") || (key === "date" && value === "Upcoming");
        if (value === null || value === "" || isDefault) params.delete(key);
        else params.set(key, value);
      }
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [router, pathname, searchParams]
  );

  const upcomingEvents = getUpcomingEvents(events);
  const featuredEvents = getFeaturedUpcomingEvents(events);
  const featured = featuredEvents[0] ?? null;
  const pastEvents = getPastEvents(events);
  const pyramidsCount = upcomingEvents.filter(isPyramidsEvent).length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    const threeMonthsLater = new Date(now.getFullYear(), now.getMonth() + 3, now.getDate());
    return upcomingEvents.filter((e) => {
      const matchQuery =
        q.length === 0 ||
        [e.title, e.shortDescription, e.city, e.location]
          .filter(Boolean)
          .some((t) => String(t).toLowerCase().includes(q));
      const cats = [e.category, ...(e.categories ?? [])] as string[];
      const matchCategory =
        category === "All"
          ? true
          : category === "Popular Events"
            ? Boolean(e.isPopular)
            : category === PYRAMIDS_CATEGORY
              ? isPyramidsEvent(e)
              : cats.includes(category);
      const iso = parseStartDate(e.date);
      let matchDate = true;
      if (dateFilter !== "All") {
        const d = new Date(iso);
        if (isNaN(d.getTime())) {
          matchDate = true;
        } else if (dateFilter === "Upcoming") {
          matchDate = d >= now;
        } else if (dateFilter === "This Month") {
          matchDate = d >= startOfMonth && d <= endOfMonth;
        } else if (dateFilter === "Next 3 Months") {
          matchDate = d >= now && d <= threeMonthsLater;
        }
      }
      return matchQuery && matchCategory && matchDate;
    });
  }, [query, category, dateFilter, upcomingEvents]);

  const pillClass = (active: boolean) =>
    `rounded-full min-h-[40px] px-5 py-2 text-sm font-medium tracking-wide transition-all duration-200 ${
      active
        ? "bg-accent-gold/15 border border-accent-gold text-accent-gold-ink font-semibold"
        : "bg-transparent border border-border text-text-secondary hover:border-accent-gold/40 hover:text-accent-gold-ink"
    }`;

  const activeFilterCount = (query ? 1 : 0) + (category !== "All" ? 1 : 0) + (dateFilter !== "Upcoming" ? 1 : 0);

  const filterPanel = (
    <div
      className={`${
        filtersOpen ? "block" : "hidden"
      } md:block bg-surface-2 rounded-2xl p-4 max-md:rounded-b-none max-md:rounded-t-2xl max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-[80] max-md:max-h-[80dvh] max-md:overflow-y-auto max-md:shadow-2xl`}
      style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
    >
      <div className="mb-4 flex items-center justify-between md:hidden">
        <span className="text-sm font-medium text-text-primary">Filters</span>
        <button
          type="button"
          aria-label="Close filters"
          onClick={() => setFiltersOpen(false)}
          className="rounded-lg p-2 text-text-secondary hover:text-text-primary"
        >
          <X size={18} />
        </button>
      </div>
      <div className="max-w-2xl mx-auto relative mb-4 pb-4 border-b border-border">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-accent-gold-ink/50" size={18} />
        <input
          value={query}
          onChange={(e) => update({ q: e.target.value })}
          placeholder="Search events"
          aria-label="Search events"
          className="w-full h-12 rounded-full bg-surface backdrop-blur-sm border border-border focus:border-accent-gold/60 text-text-primary placeholder:text-text-secondary pl-12 pr-12 outline-none focus:shadow-[0_0_0_1px_rgba(201,168,76,0.3)]"
        />
        {query.length > 0 && (
          <button
            aria-label="Clear search"
            onClick={() => update({ q: null })}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary hover:text-accent-gold-ink transition-colors"
          >
            <X size={18} />
          </button>
        )}
      </div>
      <div className="mb-2 text-[10px] tracking-[0.2em] text-text-secondary">CATEGORY</div>
      <div className="flex gap-2 overflow-x-auto whitespace-nowrap scrollbar-hide [-ms-overflow-style:none] [scrollbar-width:none]">
        {CATEGORY_PILLS.map((c) => (
          <button
            key={c}
            onClick={() => update({ cat: c })}
            className={pillClass(category === c)}
          >
            {c === PYRAMIDS_CATEGORY ? `${PYRAMIDS_CATEGORY} (${pyramidsCount})` : c}
          </button>
        ))}
      </div>
      <div className="mt-4 mb-2 text-[10px] tracking-[0.2em] text-text-secondary">DATE</div>
      <div className="flex gap-2 overflow-x-auto whitespace-nowrap scrollbar-hide [-ms-overflow-style:none] [scrollbar-width:none]">
        {DATE_PILLS.map((d) => (
          <button key={d} onClick={() => update({ date: d })} className={pillClass(dateFilter === d)}>
            {d}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <>
      {featured && <FeaturedEvent event={featured} />}
      <section className="section border-t border-border/50">
        <div className="container-x mx-auto max-w-7xl">
          {/* Mobile: a single filter button opens the bottom sheet. */}
          <div className="mb-6 md:hidden">
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm text-text-primary"
            >
              <SlidersHorizontal size={16} className="text-accent-gold-ink" />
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

          {filterPanel}

          <div className="text-sm text-text-secondary mb-4 mt-8">Showing {filtered.length} events</div>
          {upcomingEvents.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-accent-gold-ink uppercase tracking-widest text-xs mb-4">COMING SOON</p>
              <h2 className="font-serif text-3xl text-text-primary mb-4">New Events Coming Soon</h2>
              <p className="text-text-secondary">Check back soon for upcoming Egypt events and festivals.</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center">
              <Compass size={36} className="mx-auto mb-3 text-accent-gold-ink" />
              <h3 className="font-serif text-2xl text-text-primary mb-1">No results found</h3>
              <p className="text-text-secondary mb-3">Try adjusting your filters or search term</p>
              <button
                onClick={() => update({ q: null, cat: null, date: null })}
                className="text-accent-gold-ink underline"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 transition-opacity">
              {filtered.map((e) => (
                <EventCard key={e.slug} event={e} label={isPyramidsEvent(e) ? "Pyramids" : undefined} />
              ))}
            </div>
          )}

          {/* Past Events Archive */}
          {pastEvents.length > 0 && (
            <div className="mt-16 pt-8 border-t border-border/50">
              <button
                onClick={() => update({ past: showPastEvents ? null : "1" })}
                className="flex items-center gap-2 mx-auto text-xs uppercase tracking-[0.3em] text-accent-gold-ink hover:text-accent-gold-ink/80 transition-colors"
              >
                <span>{showPastEvents ? "Hide" : "View"} Past Events</span>
                <svg
                  className={`w-4 h-4 transition-transform duration-300 ${showPastEvents ? "rotate-180" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div
                className={`overflow-hidden transition-all duration-500 ease-in-out ${
                  showPastEvents ? "max-h-[4000px] opacity-100" : "max-h-0 opacity-0"
                }`}
              >
                <div className="mt-8">
                  <p className="text-xs uppercase tracking-widest text-text-secondary mb-6 text-center">Past Events Archive</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {pastEvents.map((e) => (
                      <div key={e.slug} className="relative opacity-60 hover:opacity-80 transition-opacity">
                        <div className="absolute top-2 left-2 z-10 bg-black/80 text-white text-xs px-2 py-1 rounded backdrop-blur-md border border-white/20">
                          Past Event
                        </div>
                        <EventCard event={e} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
