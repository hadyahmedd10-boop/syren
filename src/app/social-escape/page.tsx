import type { Metadata } from "next";
import Link from "next/link";
import { Users } from "lucide-react";
import HeroShell from "@/components/ui/HeroShell";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { features } from "@/config/features";
import { getPublishableDepartures } from "@/data/socialEscape";
import { events } from "@/data/events";
import CustomiseBlock from "@/components/sections/social-escape/CustomiseBlock";
import SocialEscapeView from "@/components/sections/social-escape/SocialEscapeView";

export function generateMetadata(): Metadata {
  const base: Metadata = {
    title: { absolute: "The Social Escape | Syren Egypt" },
    description:
      "The Social Escape: small-group departures around Egypt's biggest events for solo travellers and couples. Solo or couple occupancy only, 18+. Enquire on WhatsApp.",
    alternates: { canonical: "/social-escape" },
    openGraph: {
      title: "The Social Escape | Syren Egypt",
      description:
        "Small-group departures around Egypt's biggest events for solo travellers and couples. Solo or couple occupancy only, 18+.",
      url: "/social-escape",
    },
    twitter: {
      title: "The Social Escape | Syren Egypt",
      description:
        "Small-group departures around Egypt's biggest events for solo travellers and couples. Solo or couple occupancy only, 18+.",
    },
  };
  // While the feature is switched off, keep the route out of the index.
  return features.socialEscape ? base : { ...base, robots: { index: false, follow: false } };
}

export const dynamic = "force-static";

/**
 * The Social Escape hub.
 *
 * Gated by `features.socialEscape`. When the flag is OFF the page is a neutral
 * notice with no claims, no dates and noindex. When ON it lists the departures
 * that pass the required-fields gate; if none pass, it shows the same neutral
 * notice rather than an empty or misleading list.
 */
export default function SocialEscapeHubPage() {
  if (!features.socialEscape) return <ComingSoon />;

  const departures = getPublishableDepartures();
  if (departures.length === 0) return <ComingSoon />;

  return (
    <main className="min-h-screen bg-background">
      <SocialEscapeView page="/social-escape" />
      <HeroShell
        eyebrow="Second Release"
        title="The Social Escape"
        subtitle="Travel alone. Arrive together. Solo travellers and couples who would like company around the show — a small-group departure with our team on the ground."
        heightClassName="min-h-[52vh] md:min-h-[60vh]"
      />
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "The Social Escape", path: "/social-escape" },
        ]}
      />

      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <div className="rounded-2xl border border-border bg-surface/30 p-6">
            <ul className="space-y-2 text-sm text-text-secondary">
              <li>• Solo (one person, one room) and couple occupancy only — no room-sharing with strangers.</li>
              <li>• Age 18+.</li>
              <li>• A small-group trip around the show, with our team on the ground — no host travels with the group.</li>
              <li>• Concert ticket included, subject to tier availability.</li>
              <li>• Refunds: confirmed in writing before payment.</li>
            </ul>
          </div>

          <h2 className="mt-10 font-serif text-2xl text-text-primary">Departures</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {departures.map((departure) => {
              const event = events.find((item) => item.slug === departure.eventSlug);
              return (
                <Link
                  key={departure.id}
                  href={`/social-escape/${departure.eventSlug}`}
                  className="syren-card syren-card-hover flex flex-col p-6"
                >
                  {departure.releaseLabel && (
                    <span className="mb-2 inline-flex w-fit rounded-full border border-accent-gold/40 bg-accent-gold/10 px-3 py-1 text-[10px] uppercase tracking-wider text-accent-gold-ink">
                      {departure.releaseLabel}
                    </span>
                  )}
                  <h3 className="font-serif text-xl text-text-primary">
                    {event?.title ?? departure.eventSlug}
                  </h3>
                  <p className="mt-1 text-sm text-text-secondary">{departure.displayDates}</p>
                  <span className="mt-4 text-sm font-medium text-accent-gold-ink">
                    View departure &rarr;
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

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

      <CustomiseBlock page="/social-escape" />

      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-3xl text-center">
          <h2 className="font-serif text-2xl text-text-primary">Ready when you are</h2>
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
          <h1 className="mt-4 font-serif text-3xl text-text-primary">The Social Escape</h1>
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
