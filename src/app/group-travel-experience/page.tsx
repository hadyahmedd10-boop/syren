import type { Metadata } from "next";
import Link from "next/link";
import { Users } from "lucide-react";
import HeroShell from "@/components/ui/HeroShell";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { features } from "@/config/features";
import { getPublishableDepartures } from "@/data/groupTravel";
import { events } from "@/data/events";
import { getFestivalImageUrl } from "@/lib/festivalMeta";
import GroupEnquiryForm from "@/components/sections/group-travel/GroupEnquiryForm";
import GroupTravelView from "@/components/sections/group-travel/GroupTravelView";
import GroupTravelHubCard from "@/components/sections/group-travel/GroupTravelHubCard";

const HUB_TITLE = "Group Travel Experience for Solo & Couples | Syren";
const HUB_DESCRIPTION =
  "Group Travel Experience: small-group trips around Egypt's biggest events for solo travellers and couples. Your own room, hotel and transfers handled — 18+.";
const FALLBACK_IMAGE = "/images/hero/luxury.jpg";

export function generateMetadata(): Metadata {
  const departures = getPublishableDepartures();
  const image = departures[0] ? getFestivalImageUrl(departures[0].eventSlug) : FALLBACK_IMAGE;

  const base: Metadata = {
    title: { absolute: HUB_TITLE },
    description: HUB_DESCRIPTION,
    alternates: { canonical: "/group-travel-experience" },
    openGraph: {
      title: HUB_TITLE,
      description: HUB_DESCRIPTION,
      url: "/group-travel-experience",
      images: [{ url: image, width: 1200, height: 630, alt: "Group Travel Experience" }],
    },
    twitter: {
      card: "summary_large_image",
      title: HUB_TITLE,
      description: HUB_DESCRIPTION,
      images: [image],
    },
  };
  // While the feature is switched off, keep the route out of the index.
  return features.groupTravel ? base : { ...base, robots: { index: false, follow: false } };
}

export const dynamic = "force-static";

/**
 * Group Travel Experience hub.
 *
 * Gated by `features.groupTravel`. When the flag is OFF the page is a neutral
 * notice with no claims, no dates and noindex. When ON it lists the departures
 * that pass the required-fields gate as image cards; if none pass, it shows the
 * same neutral notice rather than an empty or misleading list.
 */
export default function GroupTravelHubPage() {
  if (!features.groupTravel) return <ComingSoon />;

  const departures = getPublishableDepartures();
  if (departures.length === 0) return <ComingSoon />;

  const heroImage = getFestivalImageUrl(departures[0].eventSlug);

  return (
    <main className="min-h-screen bg-background">
      <GroupTravelView page="/group-travel-experience" />

      <HeroShell
        backgroundImage={heroImage}
        eyebrow="Second Release"
        title="Group Travel Experience"
        subtitle="Travel alone. Arrive together. Small-group departures around Egypt's biggest events for solo travellers and couples — your own room, a ready-made plan and people to share the night with."
        altText="Group Travel Experience — Syren"
        heightClassName="min-h-[58vh] md:min-h-[66vh]"
      />
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Group Travel Experience", path: "/group-travel-experience" },
        ]}
      />

      {/* Departures */}
      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-5xl">
          <h2 className="font-serif text-3xl text-text-primary">Upcoming events</h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-text-secondary">
            A small-group trip built around the show, for solo travellers and couples. Solo or
            couple occupancy only, 18+, with our team on the ground. Price on request.
          </p>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {departures.map((departure) => {
              const event = events.find((item) => item.slug === departure.eventSlug);
              const title = event?.title ?? departure.eventSlug;
              const alt = event
                ? `${event.title}, ${event.displayDate ?? event.date}, ${event.city}`
                : title;
              return (
                <GroupTravelHubCard
                  key={departure.id}
                  href={`/group-travel-experience/${departure.eventSlug}`}
                  imageUrl={getFestivalImageUrl(departure.eventSlug)}
                  alt={alt}
                  title={title}
                  dates={departure.displayDates}
                  releaseLabel={departure.releaseLabel}
                  eventSlug={departure.eventSlug}
                  source="/group-travel-experience"
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section border-t border-border bg-surface/20">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-3xl text-text-primary">How it works</h2>
          <ol className="mt-4 space-y-3 text-sm text-text-secondary">
            <li>1. Tell us your show night, whether you are solo or a couple, and your transfer choice.</li>
            <li>2. Your concierge replies with the hotel, room and inclusions in writing.</li>
            <li>3. You approve the written summary, then pay. Nothing is paid before you approve it.</li>
          </ol>
        </div>
      </section>

      <GroupEnquiryForm
        eventSlug="group-travel-experience"
        eventTitle="Group Travel Experience"
        page="/group-travel-experience"
      />

      {/* Final CTA */}
      <section className="section border-t border-accent-gold/30 bg-[var(--royal-blue-deep)] on-dark">
        <div className="container-x mx-auto max-w-3xl text-center">
          <h2 className="font-serif text-3xl text-text-primary">Ready when you are</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-text-secondary">
            Tell us how you like to travel and we will shape the departure around you. Solo
            travellers and couples only, 18+.
          </p>
          <Link href="/events" className="syren-btn-secondary mt-6 inline-flex">
            Browse events
          </Link>
        </div>
      </section>
    </main>
  );
}

function ComingSoon() {
  return (
    <main className="min-h-screen bg-background">
      <section className="section">
        <div className="container-x mx-auto max-w-2xl text-center">
          <Users className="mx-auto text-accent-gold-ink" size={32} aria-hidden />
          <h1 className="mt-4 font-serif text-3xl text-text-primary">Group Travel Experience</h1>
          <p className="mt-3 text-text-secondary">
            Small-group departures for solo travellers and couples are being prepared. Details
            will be published here once they are confirmed.
          </p>
          <Link href="/events" className="syren-btn-secondary mt-6 inline-flex">
            Browse events
          </Link>
        </div>
      </section>
    </main>
  );
}
