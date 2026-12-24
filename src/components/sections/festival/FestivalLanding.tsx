import type { StaticImageData } from "next/image";
import HeroShell from "@/components/ui/HeroShell";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import FestivalViewTracking from "@/components/analytics/FestivalViewTracking";
import PackageSections from "./PackageSections";
import PathChooser from "@/components/sections/events/PathChooser";
import StickyActionBar from "@/components/sections/events/StickyActionBar";
import {
  breadcrumbJsonLd,
  faqJsonLd,
  formatLastReviewed,
  LAST_REVIEWED_LABEL,
  organizationJsonLd,
  productJsonLd,
  type Faq,
} from "@/lib/festivalSeo";
import { events } from "@/data/events";
import { getEventRegion, packageFaqs } from "@/data/festivalPackages";
import { getMergedPackagesByEventSlug } from "@/lib/packageStore";
import { getFestivalImageUrl, getOfficialEventUrl } from "@/lib/festivalMeta";

export type FestivalLandingProps = {
  path: string;
  heroImage: string | StaticImageData;
  heroEyebrow: string;
  h1: string;
  heroSubtitle: string;
  heroActions?: React.ReactNode;
  /** Short, exciting lead paragraph under the packages heading. */
  summary: string;
  packagesEventSlug: string;
  packagesHeading?: string;
  packagesIntro?: string;
  packagesEmptyNotice?: React.ReactNode;
  whereToStay: React.ReactNode;
  /** Defaults to "Where to stay near the Pyramids". */
  whereToStayHeading?: string;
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
  /** Heading shown above the show-night toggle when the event has two show nights. */
  showDateHeading?: string;
  /** Body copy shown under the show-night toggle. */
  showDateBody?: string;
};

const MONTHS_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** "2027-03-19" → "19 March 2027". */
function formatShowNight(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${MONTHS_LONG[m - 1]} ${y}`;
}

/** Display hostname for the official event site, e.g. "anyma.com". */
function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export default function FestivalLanding({
  path,
  heroImage,
  heroEyebrow,
  h1,
  heroSubtitle,
  heroActions,
  summary,
  packagesEventSlug,
  packagesHeading,
  packagesIntro,
  packagesEmptyNotice,
  whereToStay,
  whereToStayHeading,
  bookingSteps,
  cta,
  related,
  sources,
  eventJsonLd,
  lastReviewed,
  showDateHeading,
  showDateBody,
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

  const packages = getMergedPackagesByEventSlug(packagesEventSlug);
  // The show-night toggle renders only when the event genuinely has two show
  // nights (§2.2). A single date or a single range hides the toggle.
  const showNights = Array.from(
    new Set(packages.flatMap((pkg) => pkg.stayWindows.map((w) => w.showDate)))
  ).sort();
  const showOptions =
    showNights.length > 1
      ? showNights.map((value) => ({ value, label: formatShowNight(value) }))
      : undefined;

  // Distinct stay windows across the tiers, used for the show-night options.
  const officialEventUrl = getOfficialEventUrl(packagesEventSlug);
  const officialEventSite = officialEventUrl ? hostnameOf(officialEventUrl) : null;

  // Product + AggregateOffer, emitted only for owner-verified prices (§5.3). A
  // page whose tiers all read "Price on request" publishes no Product offers.
  const pricedPackages = packages.filter((pkg) => pkg.priceFrom !== null);
  const productLd =
    pricedPackages.length > 0
      ? productJsonLd({
          name: `${h1} travel packages`,
          description: `Hotel, private transfers and a 24/7 concierge for ${h1} at the Pyramids of Giza, with inclusions confirmed in writing before payment.`,
          path,
          image: getFestivalImageUrl(packagesEventSlug),
          lowPrice: Math.min(...pricedPackages.map((pkg) => pkg.priceFrom as number)),
          highPrice: Math.max(...pricedPackages.map((pkg) => pkg.priceFrom as number)),
          currency: pricedPackages[0].currency,
          offerCount: pricedPackages.length,
        })
      : null;

  const jsonLd = [
    ...(eventJsonLd ? [eventJsonLd] : []),
    ...(productLd ? [productLd] : []),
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
        <p className="on-dark mx-auto mt-4 max-w-2xl text-[12px] leading-relaxed text-white/85 md:text-[13px]">
          {officialEventUrl && (
            <>
              Official event:{" "}
              <a
                href={officialEventUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-white"
              >
                {officialEventSite}
              </a>{" "}
              ·{" "}
            </>
          )}
          Syren is your local travel coordinator, not the organiser.
        </p>
      </HeroShell>

      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Festival Travel Egypt", path: "/festival-travel-egypt" },
          { name: h1, path },
        ]}
      />

      {/* 1. Choose Your Way to Experience Egypt — the first section after the hero. */}
      <PathChooser eventTitle={h1} eventSlug={packagesEventSlug} privateHref="#packages" page={path} />

      {/* The shared package body in the fixed §2.1 order: packages, itinerary,
          testimonials, where to stay, add-ons, not included, booking, FAQ, CTA,
          related, last updated. */}
      <PackageSections
        eventSlug={packagesEventSlug}
        page={path}
        summary={summary}
        packagesHeading={packagesHeading}
        packagesIntro={packagesIntro}
        emptyNotice={packagesEmptyNotice}
        showOptions={showOptions}
        showDateHeading={showDateHeading ?? "Which show night?"}
        showDateBody={showDateBody}
        whereToStay={whereToStay}
        whereToStayHeading={whereToStayHeading}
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
