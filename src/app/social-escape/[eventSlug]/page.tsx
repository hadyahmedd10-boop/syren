import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Minus } from "lucide-react";
import HeroShell from "@/components/ui/HeroShell";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import ItineraryTimeline from "@/components/sections/festival/ItineraryTimeline";
import CustomiseBlock from "@/components/sections/social-escape/CustomiseBlock";
import SocialEscapeView from "@/components/sections/social-escape/SocialEscapeView";
import { features } from "@/config/features";
import { getDeparturesForEvent, getPublishableDepartures } from "@/data/socialEscape";
import { events } from "@/data/events";
import { formatFromPrice } from "@/schemas/common";
import { GIZA_VENUE, SITE_URL, breadcrumbJsonLd } from "@/lib/festivalSeo";

interface Props {
  params: Promise<{ eventSlug: string }>;
}

export async function generateStaticParams() {
  if (!features.socialEscape) return [];
  return Array.from(new Set(getPublishableDepartures().map((d) => d.eventSlug))).map(
    (eventSlug) => ({ eventSlug })
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { eventSlug } = await params;
  const base: Metadata = { title: "The Social Escape | Syren Egypt" };
  if (!features.socialEscape) {
    return { ...base, robots: { index: false, follow: false } };
  }
  const [departure] = getDeparturesForEvent(eventSlug);
  if (!departure) return { ...base, robots: { index: false, follow: false } };
  const event = events.find((item) => item.slug === eventSlug);
  const title = `The Social Escape | ${event?.title ?? "Syren Egypt"}`;
  const description = `${departure.releaseLabel ? departure.releaseLabel + ": " : ""}The Social Escape for ${
    event?.title ?? "this event"
  }, ${departure.displayDates}. Solo or couple occupancy only, 18+. Enquire on WhatsApp.`.slice(0, 155);
  return {
    title,
    description,
    alternates: { canonical: `/social-escape/${eventSlug}` },
    openGraph: { title, description, url: `/social-escape/${eventSlug}` },
    twitter: { title, description },
  };
}

/** Units that are included / not included, from the owner's supplied content only. */
const INCLUDED = [
  "3 to 5 star hotel accommodation, matched to your preference",
  "Concert ticket, subject to tier availability",
  "Airport transfer — group transfer (arrive by 12:00) or a private transfer at an extra charge",
  "Our team on the ground, looking after you throughout your stay",
];

const NOT_INCLUDED = [
  "International flights — you book your own",
  "A single supplement, if you are travelling solo (it may apply)",
  "Optional excursions and extra experiences (available on request, quoted separately)",
];

const SOCIAL_MOMENTS = [
  "Welcome gathering",
  "Group dinner",
  "Festival meet-up",
  "Shared excursion",
];

const FAQ: { q: string; a: string }[] = [
  {
    q: "Who is The Social Escape for?",
    a: "Solo travellers, couples, or anyone who wants company around the show. Age 18+.",
  },
  {
    q: "Can I share a room with a stranger?",
    a: "No. Occupancy is solo (one person, one room) or couple only — we do not match roommates.",
  },
  {
    q: "Does a host travel with the group?",
    a: "No. Our team on the ground looks after you; no host or group leader travels with the group.",
  },
  {
    q: "Which show night can I choose?",
    a: "Choose 19 or 26 March 2027.",
  },
  {
    q: "Are flights included?",
    a: "No. Travellers book their own flights.",
  },
  {
    q: "When are arrival and departure dates confirmed?",
    a: "Arrival and departure dates are confirmed when you enquire.",
  },
  {
    q: "How do refunds and cancellation work?",
    a: "Confirmed in writing before payment.",
  },
  {
    q: "How much does it cost?",
    a: "Price on request. Prices are per person based on 2 sharing one room; a single supplement may apply.",
  },
];

/**
 * A Social Escape departure page.
 *
 * Renders only when the flag is ON and the departure passes the required-fields
 * gate (`getDeparturesForEvent` returns only publishable departures). Otherwise
 * `notFound()` — nothing public is shipped. Missing price shows "Price on
 * request". No group size, host or availability is ever claimed.
 */
export default async function SocialEscapeDeparturePage({ params }: Props) {
  const { eventSlug } = await params;
  if (!features.socialEscape) notFound();

  const [departure] = getDeparturesForEvent(eventSlug);
  if (!departure) notFound();

  const event = events.find((item) => item.slug === eventSlug);
  const eventTitle = event?.title ?? departure.name;
  const price = formatFromPrice(departure.fromPrice);
  const hasStayWindows = departure.stayWindows.length > 0;
  const page = `/social-escape/${eventSlug}`;
  const occupancyLabels = departure.occupancyOptions
    .map((option) => (option === "solo" ? "Solo" : "Couple"))
    .join(" or ");

  const keyFacts: { label: string; value: string }[] = [
    { label: "Event", value: eventTitle },
    { label: "Official event dates", value: departure.displayDates },
    { label: "Operator", value: "Syren — your local travel coordinator (not the organiser)" },
    { label: "Age", value: `${departure.ageMin}+` },
    { label: "Occupancy", value: occupancyLabels },
    { label: "Ticket policy", value: departure.ticketPolicy },
    { label: "Refunds", value: departure.cancellationStatement },
    { label: "Price", value: price },
  ];

  // Structured data uses verified facts only — no price (unverified), no group
  // size, no availability. The Event describes the show; the TouristTrip
  // describes the Syren Social Escape departure built around it.
  const structuredData = [
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "The Social Escape", path: "/social-escape" },
      { name: eventTitle, path: page },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "Event",
      name: eventTitle,
      description: event?.shortDescription ?? `The show at ${GIZA_VENUE.name}.`,
      startDate: departure.dates.start,
      endDate: departure.dates.end,
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: {
        "@type": "Place",
        name: event?.location ?? GIZA_VENUE.name,
        address: {
          "@type": "PostalAddress",
          addressLocality: event?.city ?? GIZA_VENUE.locality,
          addressCountry: "EG",
        },
      },
      url: `${SITE_URL}${page}`,
    },
    {
      "@context": "https://schema.org",
      "@type": "TouristTrip",
      name: departure.name,
      description: `A small-group Social Escape departure for ${eventTitle}, ${departure.displayDates}. Solo or couple occupancy only, 18+.`,
      touristType: ["Solo travellers", "Couples"],
      url: `${SITE_URL}${page}`,
      provider: { "@type": "TravelAgency", name: "Syren Travel", url: SITE_URL },
      itinerary: {
        "@type": "ItemList",
        itemListElement: departure.itinerary.map((day, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: day.title,
        })),
      },
    },
  ];

  return (
    <main className="min-h-screen bg-background">
      <SocialEscapeView page={page} />
      <JsonLd data={structuredData} />

      {/* Hero */}
      <HeroShell
        eyebrow={departure.releaseLabel ?? "Second Release"}
        title="The Social Escape"
        subtitle={`Travel alone. Arrive together. ${departure.name} for ${eventTitle} — ${departure.displayDates}.`}
        heightClassName="min-h-[52vh] md:min-h-[60vh]"
      />
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "The Social Escape", path: "/social-escape" },
          { name: eventTitle, path: page },
        ]}
      />

      {/* Key facts */}
      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-3xl text-text-primary">The essentials</h2>
          <dl className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-2">
            {keyFacts.map((fact) => (
              <div key={fact.label}>
                <dt className="text-[11px] uppercase tracking-[0.2em] text-text-secondary">
                  {fact.label}
                </dt>
                <dd className="mt-1 text-text-primary">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Customise — after hero */}
      <CustomiseBlock page={page} eventTitle={eventTitle} dates={departure.displayDates} />

      {/* How it works */}
      <section className="section border-t border-border bg-surface/20">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-2xl text-text-primary">How it works</h2>
          <ol className="mt-4 space-y-3 text-sm text-text-secondary">
            <li>1. Enquire on WhatsApp with your show night, solo or couple, and transfer choice.</li>
            <li>2. Your concierge replies with the hotel, room and inclusions in writing.</li>
            <li>3. You approve the written summary, then pay. Nothing is paid before you approve it.</li>
          </ol>
        </div>
      </section>

      {/* Itinerary */}
      <section id="itinerary" className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-2xl text-text-primary">Itinerary</h2>
          <p className="mt-2 text-sm text-text-secondary">
            An illustrative day-by-day. Your final plan is confirmed in writing before any payment.
          </p>
          <ItineraryTimeline
            className="mt-6"
            illustrative
            days={departure.itinerary.map((day) => ({
              day: day.day,
              title: day.title,
              description: day.description,
              badge: day.badge,
              items: day.items,
            }))}
          />
        </div>
      </section>

      {/* Customise — after itinerary */}
      <CustomiseBlock page={page} eventTitle={eventTitle} dates={departure.displayDates} />

      {/* Social moments */}
      <section className="section border-t border-border bg-surface/20">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-2xl text-text-primary">Social moments</h2>
          <p className="mt-2 text-sm text-text-secondary">
            Optional moments to meet the others — none are compulsory, and details are confirmed
            on enquiry. Free time is always protected.
          </p>
          <ul className="mt-4 grid gap-2 text-sm text-text-secondary sm:grid-cols-2">
            {SOCIAL_MOMENTS.map((moment) => (
              <li key={moment}>• {moment}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Rooms and occupancy */}
      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-2xl text-text-primary">Rooms and occupancy</h2>
          <ul className="mt-4 space-y-2 text-sm text-text-secondary">
            <li>• Accommodation: 3 to 5 star hotels matched to your preference.</li>
            <li>• Occupancy: Solo (one person, one room) or Couple only. No room-sharing with strangers.</li>
            <li>• Prices are per person based on 2 sharing one room; a single supplement may apply.</li>
          </ul>

          <div className="mt-6 rounded-2xl border border-accent-gold/30 bg-surface/40 p-6">
            <h3 className="font-serif text-lg text-text-primary">Arrival and departure</h3>
            {hasStayWindows ? (
              <ul className="mt-2 space-y-1 text-sm text-text-secondary">
                {departure.stayWindows.map((window) => (
                  <li key={`${window.checkIn}-${window.checkOut}`}>
                    Arrive {window.checkIn} — depart {window.checkOut} ({window.nights} nights)
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-text-secondary">
                Arrival and departure dates confirmed when you enquire.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Customise — after rooms */}
      <CustomiseBlock page={page} eventTitle={eventTitle} dates={departure.displayDates} />

      {/* Transfers */}
      <section className="section border-t border-border bg-surface/20">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-2xl text-text-primary">Transfers</h2>
          <ul className="mt-4 space-y-2 text-sm text-text-secondary">
            <li>
              • Group transfer — arrive by {departure.transferOptions.group.arrivalBy}.
            </li>
            <li>• Private airport transfer — available at an extra charge.</li>
            <li>• Travellers book their own flights; Syren does not sell flights.</li>
          </ul>
        </div>
      </section>

      {/* What is included and not included */}
      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-2xl text-text-primary">What is included and not included</h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-border bg-surface/30 p-5">
              <h3 className="font-serif text-lg text-text-primary">Included</h3>
              <ul className="mt-3 space-y-2 text-sm text-text-secondary">
                {INCLUDED.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check size={16} className="mt-0.5 shrink-0 text-accent-gold-ink" aria-hidden />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-border bg-surface/30 p-5">
              <h3 className="font-serif text-lg text-text-primary">Not included</h3>
              <ul className="mt-3 space-y-2 text-sm text-text-secondary">
                {NOT_INCLUDED.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Minus size={16} className="mt-0.5 shrink-0 text-text-secondary" aria-hidden />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Who it is for */}
      <section className="section border-t border-border bg-surface/20">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-2xl text-text-primary">Who it is for</h2>
          <p className="mt-3 text-sm leading-relaxed text-text-secondary">
            Solo travellers, couples, or anyone who would like company around the show. Age 18+.
            A small-group trip, with our team on the ground — no host or group leader travels with
            the group.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-2xl text-text-primary">Frequently asked questions</h2>
          <div className="mt-4 border-t border-border">
            {FAQ.map((item) => (
              <details key={item.q} className="group border-b border-border">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5">
                  <span className="font-serif text-lg text-text-primary transition-colors group-hover:text-accent-gold-ink">
                    {item.q}
                  </span>
                  <span
                    className="shrink-0 text-xl leading-none text-text-secondary transition-transform duration-300 group-open:rotate-45 group-hover:text-accent-gold-ink"
                    aria-hidden
                  >
                    +
                  </span>
                </summary>
                <p className="pb-5 leading-relaxed text-text-secondary">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="section border-t border-border bg-surface/20">
        <div className="container-x mx-auto max-w-3xl text-center">
          <h2 className="font-serif text-2xl text-text-primary">How booking works</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-text-secondary">
            Enquire on WhatsApp, and your concierge confirms the hotel, room and inclusions in
            writing. Nothing is paid until you approve the written summary.
          </p>
          <p className="mt-4 text-sm text-text-secondary">{price}</p>
        </div>
      </section>

      <CustomiseBlock page={page} eventTitle={eventTitle} dates={departure.displayDates} />

      <div className="container-x mx-auto max-w-4xl py-6">
        <Link href="/social-escape" className="text-sm text-accent-gold-ink hover:underline">
          ← Back to The Social Escape
        </Link>
      </div>
    </main>
  );
}
