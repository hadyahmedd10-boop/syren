import type { StaticImageData } from "next/image";
import HeroShell from "@/components/ui/HeroShell";
import JsonLd from "@/components/seo/JsonLd";
import PackageSections from "./PackageSections";
import {
  breadcrumbJsonLd,
  faqJsonLd,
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
  included: string[];
  notIncluded: string[];
  bookingSteps: string[];
  faqs: Faq[];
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
  included,
  notIncluded,
  bookingSteps,
  faqs,
  cta,
  related,
  sources,
  eventJsonLd,
}: FestivalLandingProps) {
  // Shared package FAQs (region aware) are shown here too, so the FAQPage
  // JSON-LD always mirrors the questions that are actually rendered.
  const linkedEvent = events.find((event) => event.slug === packagesEventSlug);
  const region = linkedEvent ? getEventRegion(linkedEvent) : "other";
  const combinedFaqs: Faq[] = [...faqs];
  for (const faq of packageFaqs(region)) {
    if (!combinedFaqs.some((item) => item.question.toLowerCase() === faq.question.toLowerCase())) {
      combinedFaqs.push(faq);
    }
  }

  const jsonLd = [
    ...(eventJsonLd ? [eventJsonLd] : []),
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Festival Travel", path: "/festival-travel-egypt" },
      { name: h1, path },
    ]),
    faqJsonLd(combinedFaqs),
    organizationJsonLd(),
  ];

  return (
    <main className="min-h-screen bg-background">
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

      {/* Answer-first summary + key facts */}
      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl space-y-10">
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

          {extraSections}
        </div>
      </section>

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
        included={included}
        notIncluded={notIncluded}
        howToGetThere={howToGetThere}
        bookingSteps={bookingSteps}
        faqs={combinedFaqs}
        cta={cta}
        related={related}
        sources={sources}
      />

      <JsonLd data={jsonLd} />
    </main>
  );
}
