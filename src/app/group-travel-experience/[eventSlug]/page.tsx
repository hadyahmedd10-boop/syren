import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/seo/JsonLd";
import GroupTravelView from "@/components/sections/group-travel/GroupTravelView";
import GroupTravelDeparture from "@/components/sections/group-travel/GroupTravelDeparture";
import { features } from "@/config/features";
import { getDeparturesForEvent, getPublishableDepartures } from "@/data/groupTravel";
import { events } from "@/data/events";
import { getFestivalImageUrl } from "@/lib/festivalMeta";
import { shortEventName } from "@/data/festivalPackages";
import { GIZA_VENUE, SITE_URL, breadcrumbJsonLd } from "@/lib/festivalSeo";

const TITLE_SUFFIX = " | Syren";

interface Props {
  params: Promise<{ eventSlug: string }>;
}

/** "{Event} Group Trip for Solo & Couples | Syren", clamped to 60 characters. */
function departureTitle(eventTitle: string): string {
  const base = `${shortEventName(eventTitle)} Group Trip for Solo & Couples`;
  const max = 60 - TITLE_SUFFIX.length;
  if (base.length <= max) return `${base}${TITLE_SUFFIX}`;
  return `${base.slice(0, max - 1).trimEnd()}\u2026${TITLE_SUFFIX}`;
}

export async function generateStaticParams() {
  if (!features.groupTravel) return [];
  return Array.from(new Set(getPublishableDepartures().map((d) => d.eventSlug))).map(
    (eventSlug) => ({ eventSlug })
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { eventSlug } = await params;
  const base: Metadata = { title: "Group Travel Experience | Syren Egypt" };
  if (!features.groupTravel) {
    return { ...base, robots: { index: false, follow: false } };
  }
  const [departure] = getDeparturesForEvent(eventSlug);
  const event = events.find((item) => item.slug === eventSlug);
  if (!departure || !event) return { ...base, robots: { index: false, follow: false } };

  const title = departureTitle(event.title);
  const description =
    `Travel to ${event.title} alone or as a couple in a small group. Your own room, hotel and transfers handled, optional social moments. 18+. Enquire on WhatsApp.`.slice(
      0,
      155
    );
  const image = getFestivalImageUrl(event.slug);

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/group-travel-experience/${eventSlug}` },
    openGraph: {
      title,
      description,
      url: `/group-travel-experience/${eventSlug}`,
      images: [{ url: image, width: 1200, height: 630, alt: event.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

/**
 * A Group Travel Experience departure page.
 *
 * Renders only when the flag is ON and the departure passes the required-fields
 * gate (`getDeparturesForEvent` returns only publishable departures). Otherwise
 * `notFound()` — nothing public is shipped. Missing price shows "Price on
 * request". No group size, host or availability is ever claimed.
 */
export default async function GroupTravelDeparturePage({ params }: Props) {
  const { eventSlug } = await params;
  if (!features.groupTravel) notFound();

  const [departure] = getDeparturesForEvent(eventSlug);
  if (!departure) notFound();

  const event = events.find((item) => item.slug === eventSlug);
  if (!event) notFound();

  const page = `/group-travel-experience/${eventSlug}`;
  const eventTitle = event.title;
  const image = getFestivalImageUrl(event.slug);

  // Structured data uses verified facts only — no price (unverified), no group
  // size, no availability. The Event describes the show; the TouristTrip
  // describes the Syren Group Travel Experience departure built around it.
  const structuredData = [
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Group Travel Experience", path: "/group-travel-experience" },
      { name: eventTitle, path: page },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "Event",
      name: eventTitle,
      description: event.shortDescription,
      startDate: departure.dates.start,
      endDate: departure.dates.end,
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      image: image.startsWith("http") ? image : `${SITE_URL}${image}`,
      location: {
        "@type": "Place",
        name: event.location ?? GIZA_VENUE.name,
        address: {
          "@type": "PostalAddress",
          addressLocality: event.city ?? GIZA_VENUE.locality,
          addressCountry: "EG",
        },
      },
      url: `${SITE_URL}${page}`,
    },
    {
      "@context": "https://schema.org",
      "@type": "TouristTrip",
      name: departure.name,
      description: `A Group Travel Experience trip for ${eventTitle}, ${departure.displayDates}. Solo or couple occupancy only, 18+.`,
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
      <GroupTravelView page={page} />
      <JsonLd data={structuredData} />
      <GroupTravelDeparture departure={departure} event={event} page={page} />
    </main>
  );
}
