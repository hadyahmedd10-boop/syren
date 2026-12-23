import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/seo/JsonLd";
import SocialEscapeView from "@/components/sections/social-escape/SocialEscapeView";
import SocialEscapeDeparture from "@/components/sections/social-escape/SocialEscapeDeparture";
import { features } from "@/config/features";
import { getDeparturesForEvent, getPublishableDepartures } from "@/data/socialEscape";
import { events } from "@/data/events";
import { getFestivalImageUrl } from "@/lib/festivalMeta";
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
  const event = events.find((item) => item.slug === eventSlug);
  if (!departure || !event) return { ...base, robots: { index: false, follow: false } };

  const title = `${event.title} Solo & Couples Trip from Egypt | The Social Escape`;
  const description =
    `Travel to ${event.title} alone or as a couple. Your own room, small group, optional social moments, hotel and transfers handled. 18+. Enquire on WhatsApp.`.slice(
      0,
      155
    );
  const image = getFestivalImageUrl(event.slug);

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/social-escape/${eventSlug}` },
    openGraph: {
      title,
      description,
      url: `/social-escape/${eventSlug}`,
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
  if (!event) notFound();

  const page = `/social-escape/${eventSlug}`;
  const eventTitle = event.title;
  const image = getFestivalImageUrl(event.slug);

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
      <SocialEscapeDeparture departure={departure} event={event} page={page} />
    </main>
  );
}
