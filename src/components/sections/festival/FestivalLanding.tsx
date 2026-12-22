import type { StaticImageData } from "next/image";
import HeroShell from "@/components/ui/HeroShell";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import FestivalViewTracking from "@/components/analytics/FestivalViewTracking";
import PackageSections from "./PackageSections";
import PlanningBlock from "./PlanningBlock";
import PathChooser from "@/components/sections/events/PathChooser";
import StickyActionBar from "@/components/sections/events/StickyActionBar";
import {
  breadcrumbJsonLd,
  faqJsonLd,
  formatLastReviewed,
  LAST_REVIEWED_LABEL,
  organizationJsonLd,
  type Faq,
} from "@/lib/festivalSeo";
import { events } from "@/data/events";
import { getEventRegion, packageFaqs } from "@/data/festivalPackages";

export type KeyFact = { label: string; value: string; href?: string };

export type FestivalLandingProps = {
  path: string;
  heroImage: string | StaticImageData;
  heroEyebrow: string;
  h1: string;
  heroSubtitle: string;
  heroActions?: React.ReactNode;
  /** Answer-first summary, 40–60 words. */
  summary: string;
  keyFacts: KeyFact[];
  packagesEventSlug: string;
  packagesHeading?: string;
  packagesIntro?: string;
  packagesEmptyNotice?: React.ReactNode;
  /** Optional extra block, e.g. an edition history. */
  extraSections?: React.ReactNode;
  whereToStay: React.ReactNode;
  /** Defaults to "Where to stay near the Pyramids". */
  whereToStayHeading?: string;
  howToGetThere: React.ReactNode;
  bookingSteps: string[];
  cta: {
    heading: string;
    body: string;
    buttonLabel: string;
    bookingTitle: string;
    bookingSlug: string;
    whatsappMessage: string;
    packageId?: string;
  };
  related: { href: string; label: string }[];
  sources?: { label: string; href: string }[];
  eventJsonLd?: Record<string, unknown>;
  /** Per-page review date, shown as "Last updated: …". Defaults to the shared label. */
  lastReviewed?: string;
  /** Optional show-date selector (e.g. Anyma's "19 or 26 March?"). */
  showDateSelector?: React.ReactNode;
};

export default function FestivalLanding({
  path,
  heroImage,
  heroEyebrow,
  h1,
  heroSubtitle,
  heroActions,
  summary,
  keyFacts,
  packagesEventSlug,
  packagesHeading,
  packagesIntro,
  packagesEmptyNotice,
  extraSections,
  whereToStay,
  whereToStayHeading,
  howToGetThere,
  bookingSteps,
  cta,
  related,
  sources,
  eventJsonLd,
  lastReviewed,
  showDateSelector,
}: FestivalLandingProps) {
  // The eight shared package FAQs are the only FAQ set shown on an event page,
  // so the FAQPage JSON-LD always mirrors exactly what is rendered.
  const linkedEvent = events.find((event) => event.slug === packagesEventSlug);
  const region = linkedEvent ? getEventRegion(linkedEvent) : "other";
  const pageFaqs: Faq[] = packageFaqs(region);
  // "Last updated" comes from the event data, never a hand-typed date.
  const resolvedLastReviewed =
    lastReviewed ??
    (linkedEvent?.lastReviewed ? formatLastReviewed(linkedEvent.lastReviewed) : LAST_REVIEWED_LABEL);

  const jsonLd = [
    ...(eventJsonLd ? [eventJsonLd] : []),
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Festival Travel", path: "/festival-travel-egypt" },
      { name: h1, path },
    ]),
    faqJsonLd(pageFaqs),
    organizationJsonLd(),
  ];

  return (
    <main className="min-h-screen bg-background">
      <FestivalViewTracking page={path} festival={packagesEventSlug} />
      <HeroShell
        backgroundImage={heroImage}
        eyebrow={heroEyebrow}
        title={h1}
        subtitle={heroSubtitle}
        altText={`${h1} — Syren Egypt`}
        heightClassName="min-h-[58vh] md:min-h-[68vh]"
      >
        {heroActions && (
          <div className="on-dark flex flex-wrap items-center justify-center gap-3">{heroActions}</div>
        )}
      </HeroShell>

      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Festival Travel Egypt", path: "/festival-travel-egypt" },
          { name: h1, path },
        ]}
      />

      {/* Answer-first summary + key facts */}
      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl space-y-10">
          <div className="rounded-2xl border border-accent-gold/40 bg-accent-gold/5 p-5">
            <p className="text-sm leading-relaxed text-text-secondary">
              <span className="font-medium text-text-primary">Syren is your local travel coordinator.</span>{" "}
              We are not the festival organiser — we arrange the hotel, the private airport and venue
              transfers and a WhatsApp concierge around the event, so you can arrive, enjoy the show and
              leave the logistics to us.
            </p>
          </div>

          <p className="text-lg leading-relaxed text-text-secondary">{summary}</p>

          <div className="rounded-2xl border border-accent-gold/30 bg-surface/40 p-6 backdrop-blur-sm">
            <h2 className="mb-4 font-serif text-2xl text-text-primary">Key facts</h2>
            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              {keyFacts.map((fact) => (
                <div key={fact.label}>
                  <dt className="text-[11px] uppercase tracking-[0.2em] text-text-secondary">
                    {fact.label}
                  </dt>
                  <dd className="mt-1 font-medium text-text-primary">
                    {fact.href ? (
                      <a
                        href={fact.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-accent-gold-ink underline underline-offset-2"
                      >
                        {fact.value}
                      </a>
                    ) : (
                      fact.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {showDateSelector}

          {extraSections}

          <PlanningBlock />
        </div>
      </section>

      <PathChooser eventTitle={h1} eventSlug={packagesEventSlug} privateHref="#packages" page={path} />

      {/* The shared package body: packages, itinerary, comparison, add-ons,
          customise CTA, getting there, booking, FAQ, related, sources. */}
      <PackageSections
        eventSlug={packagesEventSlug}
        page={path}
        packagesHeading={packagesHeading}
        packagesIntro={packagesIntro}
        emptyNotice={packagesEmptyNotice}
        whereToStay={whereToStay}
        whereToStayHeading={whereToStayHeading}
        howToGetThere={howToGetThere}
        bookingSteps={bookingSteps}
        faqs={pageFaqs}
        cta={cta}
        related={related}
        sources={sources}
        lastReviewed={resolvedLastReviewed}
      />

      <div className="h-20 md:hidden" aria-hidden />
      <StickyActionBar bookHref="#packages" eventTitle={h1} page={path} />
      <JsonLd data={jsonLd} />
    </main>
  );
}
