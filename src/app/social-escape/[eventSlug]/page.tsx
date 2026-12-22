import type { Metadata } from "next";
import { notFound } from "next/navigation";
import HeroShell from "@/components/ui/HeroShell";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { features } from "@/config/features";
import { getDeparturesForEvent, getPublishableDepartures } from "@/data/socialEscape";
import { events } from "@/data/events";
import { formatFromPrice } from "@/schemas/common";
import CustomiseBlock from "@/components/sections/social-escape/CustomiseBlock";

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
  if (!features.socialEscape) return { title: "The Social Escape | Syren Egypt" };
  const [departure] = getDeparturesForEvent(eventSlug);
  if (!departure) return { title: "The Social Escape | Syren Egypt" };
  const event = events.find((item) => item.slug === eventSlug);
  const title = `The Social Escape | Syren Egypt`;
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
  const price = formatFromPrice(departure.fromPrice);
  const hasStayWindows = departure.stayWindows.length > 0;

  const keyFacts: { label: string; value: string }[] = [
    { label: "Event", value: event?.title ?? eventSlug },
    { label: "Official event dates", value: departure.displayDates },
    { label: "Operator", value: "Syren — your local travel coordinator (not the organiser)" },
    { label: "Age", value: `${departure.ageMin}+` },
    {
      label: "Occupancy",
      value: departure.occupancyOptions
        .map((option) => (option === "solo" ? "Solo" : "Couple"))
        .join(" or "),
    },
    { label: "Ticket policy", value: departure.ticketPolicy },
    { label: "Refunds", value: departure.cancellationStatement },
    { label: "Price", value: price },
  ];

  return (
    <main className="min-h-screen bg-background">
      <HeroShell
        eyebrow={departure.releaseLabel ?? "Second Release"}
        title="The Social Escape"
        subtitle={`${event?.title ?? "This event"} — ${departure.displayDates}. Solo travellers and couples, 18+.`}
        heightClassName="min-h-[52vh] md:min-h-[60vh]"
      />
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "The Social Escape", path: "/social-escape" },
          { name: event?.title ?? eventSlug, path: `/social-escape/${eventSlug}` },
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

          <div className="mt-8 rounded-2xl border border-accent-gold/30 bg-surface/40 p-6">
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

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-border bg-surface/30 p-5">
              <h3 className="font-serif text-lg text-text-primary">Airport transfers</h3>
              <ul className="mt-2 space-y-1 text-sm text-text-secondary">
                <li>Group transfer — arrive by {departure.transferOptions.group.arrivalBy}.</li>
                <li>Private airport transfer — available at an extra charge.</li>
              </ul>
            </div>
            <div className="rounded-2xl border border-border bg-surface/30 p-5">
              <h3 className="font-serif text-lg text-text-primary">Our team on the ground</h3>
              <p className="mt-2 text-sm text-text-secondary">
                {departure.onGroundTeamStatement}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Customise — after hero */}
      <CustomiseBlock page={`/social-escape/${eventSlug}`} eventTitle={event?.title} dates={departure.displayDates} />

      {departure.singleSupplementNote && (
        <section className="border-t border-border bg-background">
          <div className="container-x mx-auto max-w-4xl py-10">
            <p className="text-sm text-text-secondary">{departure.singleSupplementNote}</p>
          </div>
        </section>
      )}

      {/* Final CTA */}
      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-3xl text-center">
          <h2 className="font-serif text-2xl text-text-primary">How booking works</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-text-secondary">
            Enquire on WhatsApp, and your concierge confirms the hotel, room and inclusions in
            writing. Nothing is paid until you approve the written summary.
          </p>
          <p className="mt-4 text-sm text-text-secondary">{price}</p>
        </div>
      </section>

      <CustomiseBlock
        page={`/social-escape/${eventSlug}`}
        eventTitle={event?.title}
        dates={departure.displayDates}
        heading="Customise Your Experience"
        body="Tell us your occupancy and transfer preference and we will shape the departure around you."
      />
    </main>
  );
}
