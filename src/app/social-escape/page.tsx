import type { Metadata } from "next";
import Link from "next/link";
import { Users } from "lucide-react";
import HeroShell from "@/components/ui/HeroShell";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { features } from "@/config/features";
import { getPublishableDepartures } from "@/data/socialEscape";
import { events } from "@/data/events";
import CustomiseBlock from "@/components/sections/social-escape/CustomiseBlock";

export const metadata: Metadata = {
  title: "The Social Escape | Syren Egypt",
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

export const dynamic = "force-static";

/**
 * The Social Escape hub.
 *
 * Gated by `features.socialEscape`. When the flag is OFF the page is a neutral
 * notice with no claims and no dates. When ON it lists the departures that pass
 * the required-fields gate; if none pass, it shows the same neutral notice
 * rather than an empty or misleading list.
 */
export default function SocialEscapeHubPage() {
  if (!features.socialEscape) return <ComingSoon />;

  const departures = getPublishableDepartures();
  if (departures.length === 0) return <ComingSoon />;

  return (
    <main className="min-h-screen bg-background">
      <HeroShell
        eyebrow="Second Release"
        title="The Social Escape"
        subtitle="Solo travellers and couples who would like company around the show — a small-group departure with our team on the ground."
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
              <li>• Solo (one person, one room) and couple occupancy only.</li>
              <li>• 18+.</li>
              <li>• No room-sharing with strangers.</li>
              <li>• A Syren team on the ground — no host travels with the group.</li>
              <li>• Tickets are included, subject to tier availability.</li>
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

      <CustomiseBlock page="/social-escape" />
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
