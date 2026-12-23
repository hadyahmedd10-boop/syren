import type { Metadata } from "next";
import Link from "next/link";
import HeroShell from "@/components/ui/HeroShell";
import EventsFilterControls from "@/components/sections/events/EventsFilterControls";
import EventCard from "@/components/sections/events/EventCard";
import FeaturedEvent from "@/components/sections/events/FeaturedEvent";
import PathChooser from "@/components/sections/events/PathChooser";
import TrustBar from "@/components/sections/events/TrustBar";
import StickyActionBar from "@/components/sections/events/StickyActionBar";
import SectionHeader from "@/components/layout/SectionHeader";
import { events } from "@/data/events";
import {
  getUpcomingEvents,
  getUpcomingPyramidsEvents,
  getFeaturedUpcomingEvents,
  getPastEvents,
  isPyramidsEvent,
} from "@/lib/eventUtils";

const PYRAMIDS_CATEGORY = "Events by the Pyramids";

const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** English "Month YYYY" for an ISO date, locale-independent so builds are deterministic. */
function monthYear(iso: string): string {
  const [y, m] = iso.split("-").map(Number);
  if (!y || !m) return iso;
  return `${MONTHS_LONG[m - 1]} ${y}`;
}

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

// The soonest upcoming event drives the hero subtitle and the description; the
// full year RANGE of the upcoming events drives the title, so no stale year is
// ever hard-coded in metadata.
const upcomingAll = getUpcomingEvents(events).sort(
  (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
);
const nextEvent = upcomingAll[0];
const upcomingYears = Array.from(
  new Set(upcomingAll.map((e) => new Date(e.date).getFullYear()).filter((y) => !Number.isNaN(y)))
).sort((a, b) => a - b);
const yearLabel =
  upcomingYears.length === 0
    ? `${new Date().getFullYear()}`
    : upcomingYears[0] === upcomingYears[upcomingYears.length - 1]
      ? `${upcomingYears[0]}`
      : `${upcomingYears[0]}\u2013${upcomingYears[upcomingYears.length - 1]}`;

const META_TITLE = `International Events in Egypt ${yearLabel}`;
const META_DESCRIPTION = nextEvent
  ? `Upcoming festivals and concerts in Egypt, next in ${monthYear(nextEvent.date)}. Hotels, transfers and tailored travel packages, confirmed by your Syren concierge.`
  : "Upcoming festivals and concerts in Egypt. Hotels, transfers and tailored travel packages, confirmed by your Syren concierge.";
const OG_IMAGE = "/images/hero/events.jpg";

export const metadata: Metadata = {
  title: META_TITLE,
  description: META_DESCRIPTION,
  alternates: { canonical: "/events" },
  openGraph: {
    title: META_TITLE,
    description: META_DESCRIPTION,
    url: "https://www.syrentravel.com/events",
    type: "website",
    images: [{ url: OG_IMAGE, alt: "International events and festivals in Egypt" }],
  },
  twitter: {
    card: "summary_large_image",
    title: META_TITLE,
    description: META_DESCRIPTION,
    images: [OG_IMAGE],
  },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function one(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function EventsPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const query = one(sp.q) ?? "";
  const category = one(sp.cat) ?? "All";
  const dateFilter = one(sp.date) ?? "Upcoming";
  const showPast = one(sp.past) === "1";

  const pyramidsEvents = getUpcomingPyramidsEvents(events);
  const upcomingEvents = getUpcomingEvents(events);
  const featured = getFeaturedUpcomingEvents(events)[0] ?? null;
  const pastEvents = getPastEvents(events);
  const pyramidsCount = upcomingEvents.filter(isPyramidsEvent).length;

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const threeMonthsLater = new Date(now.getFullYear(), now.getMonth() + 3, now.getDate());
  const q = query.trim().toLowerCase();

  const filtered = upcomingEvents
    .filter((e) => {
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
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const pastHref = showPast ? "/events" : "/events?past=1";

  return (
    <main className="min-h-screen bg-background">
      <HeroShell
        backgroundImage="/images/hero/events.jpg"
        objectPosition="center 80%"
        altText="International Events in Egypt - Syren Travel Egypt"
        eyebrow="Upcoming Events"
        title="International Events in Egypt"
        subtitle={
          nextEvent
            ? `The next event on our calendar is ${nextEvent.title}${
                nextEvent.displayDate ? ` (${nextEvent.displayDate})` : ""
              }. From world-renowned music festivals to exclusive exhibitions, discover what's on in Egypt — with travel packages and concierge access from Syren.`
            : "From world-renowned music festivals to exclusive art exhibitions, discover the most exciting events happening in Egypt."
        }
        heightClassName="min-h-[55vh] md:min-h-[65vh]"
      />
      <TrustBar />
      <section className="section bg-background border-t border-border">
        <div className="container-x mx-auto max-w-7xl">
          <SectionHeader title="Explore Upcoming Events" label="Culture & Music" />
        </div>
      </section>
      <section className="border-t border-border bg-surface/30 py-10">
        <div className="container-x mx-auto max-w-7xl">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-accent-gold-ink">Festival travel</p>
              <h2 className="mt-2 font-serif text-2xl md:text-3xl text-text-primary">
                Travel packages for Egypt&rsquo;s biggest festivals
              </h2>
              <p className="mt-2 max-w-2xl text-text-secondary">
                Hotels near the Pyramids, private airport transfers and a 24/7 WhatsApp concierge for
                Anyma, the Starlight Festival, Zamna and Shakira.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/festival-travel-egypt" className="syren-btn-secondary">
                Festival Travel Egypt
              </Link>
              <Link href="/anyma-egypt-2027" className="syren-btn-secondary">
                Anyma 2027
              </Link>
              <Link href="/starlight-festival-egypt" className="syren-btn-secondary">
                Starlight
              </Link>
              <Link href="/zamna-egypt-travel" className="syren-btn-secondary">
                Zamna
              </Link>
              <Link href="/shakira-egypt-2027" className="syren-btn-secondary">
                Shakira
              </Link>
            </div>
          </div>
        </div>
      </section>
      {pyramidsEvents.length > 0 && (
        <section className="section border-t border-border bg-background">
          <div className="container-x mx-auto max-w-7xl">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-accent-gold-ink">By the Pyramids</p>
                <h2 className="mt-2 font-serif text-2xl md:text-3xl text-text-primary">
                  Events by the Pyramids
                </h2>
                <p className="mt-2 max-w-2xl text-text-secondary">
                  Concerts and festivals set beside the Great Pyramids of Giza. These events also
                  appear in their usual categories below.
                </p>
              </div>
              <Link href="/pyramids-events" className="syren-btn-secondary shrink-0">
                All Pyramids events
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {pyramidsEvents.map((e) => (
                <EventCard key={e.slug} event={e} label="Pyramids" />
              ))}
            </div>
          </div>
        </section>
      )}
      <PathChooser page="events_hub" />

      {featured && <FeaturedEvent event={featured} />}

      <section className="section border-t border-border/50">
        <div className="container-x mx-auto max-w-7xl">
          <EventsFilterControls
            q={query}
            cat={category}
            date={dateFilter}
            past={showPast}
            pyramidsCount={pyramidsCount}
          />

          <div className="text-sm text-text-secondary mb-4 mt-8">
            Showing {filtered.length} events
          </div>
          {upcomingEvents.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-accent-gold-ink uppercase tracking-widest text-xs mb-4">COMING SOON</p>
              <h2 className="font-serif text-3xl text-text-primary mb-4">New Events Coming Soon</h2>
              <p className="text-text-secondary">Check back soon for upcoming Egypt events and festivals.</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center">
              <h3 className="font-serif text-2xl text-text-primary mb-1">No results found</h3>
              <p className="text-text-secondary mb-3">Try adjusting your filters or search term</p>
              <Link href="/events" className="text-accent-gold-ink underline">
                Clear all filters
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 transition-opacity">
              {filtered.map((e) => (
                <EventCard key={e.slug} event={e} label={isPyramidsEvent(e) ? "Pyramids" : undefined} />
              ))}
            </div>
          )}

          {/* Past Events Archive — server-rendered; the list stays in the HTML
              even while collapsed, and the toggle is a plain link. */}
          {pastEvents.length > 0 && (
            <div className="mt-16 pt-8 border-t border-border/50">
              <div className="text-center">
                <Link
                  href={pastHref}
                  scroll={false}
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-accent-gold-ink hover:text-accent-gold-ink/80 transition-colors"
                >
                  <span>{showPast ? "Hide" : "View"} Past Events</span>
                  <svg
                    className={`w-4 h-4 transition-transform duration-300 ${showPast ? "rotate-180" : ""}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </Link>
              </div>
              <div
                className={`overflow-hidden transition-all duration-500 ease-in-out ${
                  showPast ? "max-h-[4000px] opacity-100" : "hidden max-h-0 opacity-0"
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

      <div className="h-20 md:hidden" aria-hidden />
      <StickyActionBar bookHref="/festival-travel-egypt" bookLabel="Travel packages" page="events_hub" />
    </main>
  );
}
