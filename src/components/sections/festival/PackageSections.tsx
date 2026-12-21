import Link from "next/link";
import FestivalPackageCard from "./FestivalPackageCard";
import FestivalItinerary from "./FestivalItinerary";
import PackageComparisonTable from "./PackageComparisonTable";
import FestivalEnquiryCta from "./FestivalEnquiryCta";
import WhatsAppPreferences from "@/components/forms/WhatsAppPreferences";
import EnquiryTrigger from "@/components/forms/EnquiryTrigger";
import VehicleSelector from "@/components/ui/VehicleSelector";
import {
  CUSTOMISE_CTA,
  CUSTOMISE_NOTE,
  PACKAGE_ADDONS,
  PACKAGE_NOT_INCLUDED,
  PACKAGE_NOTES,
  formatPackagePrice,
  packageComparison,
} from "@/data/festivalPackages";
import { CONCERT_TICKETS_LINE, STARLIGHT_TICKETS_CLAUSE } from "@/config/claims";
import { getMergedPackagesByEventSlug } from "@/lib/packageStore";
import { getOfficialEventUrl } from "@/lib/festivalMeta";
import { LAST_REVIEWED_LABEL, type Faq } from "@/lib/festivalSeo";

type Props = {
  eventSlug: string;
  page: string;
  packagesHeading?: string;
  packagesIntro?: string;
  /** Rendered in place of the tier cards when the event has no packages. */
  emptyNotice?: React.ReactNode;
  whereToStay: React.ReactNode;
  whereToStayHeading?: string;
  howToGetThere: React.ReactNode;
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
  /** Per-page review date, shown as "Last updated: …". Defaults to the shared label. */
  lastReviewed?: string;
};

/**
 * The one shared package page body.
 *
 * Every event package page renders this below its hero, About/key-facts and
 * lineup, in a fixed order: travel packages (tier cards), itinerary (tabs per
 * tier), comparison table, optional add-ons, the customise note and WhatsApp
 * CTA, getting there, how booking works, the FAQ, related links and the
 * sources/last-updated footer.
 */
export default function PackageSections({
  eventSlug,
  page,
  packagesHeading = "Travel packages",
  packagesIntro,
  emptyNotice,
  whereToStay,
  whereToStayHeading = "Where to stay",
  howToGetThere,
  bookingSteps,
  faqs,
  cta,
  related,
  sources,
  lastReviewed = LAST_REVIEWED_LABEL,
}: Props) {
  const packages = getMergedPackagesByEventSlug(eventSlug);
  const hasPackages = packages.length > 0;
  const region = hasPackages ? packages[0].region : "other";
  const showSignature = packages.some((pkg) => pkg.tier === "signature");
  const showFull = packages.some((pkg) => pkg.tier === "full");
  const comparisonNights =
    packages.find((pkg) => pkg.tier === "essentials")?.nights ??
    packages.find((pkg) => pkg.tier === "signature")?.nights;
  const comparison = packageComparison(
    region,
    comparisonNights ? `${comparisonNights} nights` : undefined
  );
  const showDates = Array.from(
    new Set(packages.flatMap((pkg) => pkg.stayWindows.map((w) => w.showDate)))
  );
  const priceOnRequest = packages.every((pkg) => formatPackagePrice(pkg) === "Price on request");
  const officialEventUrl = getOfficialEventUrl(eventSlug);
  const showStarlightClause = eventSlug === "starlight-festival-2027";

  return (
    <>
      {/* 1. Travel packages */}
      <section id="packages" className="section border-t border-border bg-background scroll-mt-24">
        <div className="container-x mx-auto max-w-6xl">
          <h2 className="font-serif text-3xl md:text-4xl text-text-primary">{packagesHeading}</h2>
          {packagesIntro && (
            <p className="mt-3 max-w-3xl text-text-secondary leading-relaxed">{packagesIntro}</p>
          )}

          {hasPackages ? (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg) => (
                <FestivalPackageCard key={pkg.id} pkg={pkg} page={page} />
              ))}
            </div>
          ) : (
            emptyNotice && (
              <div className="mt-8 rounded-2xl border border-border bg-surface/30 p-6">
                {emptyNotice}
              </div>
            )
          )}

          {hasPackages && (
            <ul className="mt-6 space-y-2 text-sm text-text-secondary">
              {PACKAGE_NOTES.map((note) => (
                <li key={note}>• {note}</li>
              ))}
            </ul>
          )}

          <div className="mt-10">
            <h3 className="font-serif text-2xl text-text-primary">{whereToStayHeading}</h3>
            <div className="mt-3 space-y-3 leading-relaxed text-text-secondary">{whereToStay}</div>
          </div>
        </div>
      </section>

      {/* 2. Itinerary (tabs per tier) */}
      {hasPackages && (
        <section id="itinerary" className="section border-t border-border bg-background scroll-mt-24">
          <div className="container-x mx-auto max-w-6xl">
            <h2 className="font-serif text-3xl md:text-4xl text-text-primary">
              What your trip looks like
            </h2>
            <p className="mt-3 max-w-3xl text-text-secondary leading-relaxed">
              {showSignature
                ? "Choose a tier to see how the days are arranged. The show night is the same on every package."
                : "Here is how the days are arranged. The show night is the same on every package."}
            </p>
            <div className="mt-6">
              <FestivalItinerary packages={packages} page={page} />
            </div>
          </div>
        </section>
      )}

      {/* 3. Comparison table */}
      {hasPackages && (
        <section id="comparison" className="section border-t border-border bg-surface/20 scroll-mt-24">
          <div className="container-x mx-auto max-w-6xl">
            <h2 className="font-serif text-3xl md:text-4xl text-text-primary">
              Compare the packages
            </h2>
            <p className="mt-3 max-w-3xl text-text-secondary leading-relaxed">
              Every inclusion is confirmed in writing before any payment.
            </p>
            <div className="mt-8">
              <PackageComparisonTable
                groups={comparison}
                showSignature={showSignature}
                showFull={showFull}
              />
            </div>
            <p className="mt-4 text-sm text-text-secondary">
              {priceOnRequest
                ? "Package inclusions are confirmed in writing before any payment. \u201cPrice on request\u201d means we quote you directly once your hotel and dates are confirmed."
                : "Package inclusions are confirmed in writing before any payment."}
            </p>

            <div className="mt-8 rounded-2xl border border-border bg-background p-5">
              <h3 className="font-serif text-lg text-text-primary">Not included</h3>
              <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-text-secondary">
                {PACKAGE_NOT_INCLUDED.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span aria-hidden className="text-text-secondary/50">
                      —
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Optional add-ons */}
      {hasPackages && (
        <section id="addons" className="section border-t border-border bg-background scroll-mt-24">
          <div className="container-x mx-auto max-w-6xl">
            <h2 className="font-serif text-3xl md:text-4xl text-text-primary">
              Optional add-ons
            </h2>
            <p className="mt-3 max-w-3xl text-text-secondary leading-relaxed">
              Not included, and quoted together with your package. Tick any you would like in the
              enquiry and we will include them in your quote.
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {PACKAGE_ADDONS.map((addon) => (
                <li
                  key={addon.id}
                  className="rounded-xl border border-border bg-surface/30 px-4 py-3 text-sm text-text-primary"
                >
                  {addon.href ? (
                    <Link
                      href={addon.href}
                      className="text-accent-gold-ink underline underline-offset-2"
                    >
                      {addon.label}
                    </Link>
                  ) : (
                    addon.label
                  )}
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <EnquiryTrigger
                className="syren-btn"
                experienceTitle={packages[0].name}
                experienceSlug={packages[0].id}
                page={page}
                sourceTag="add_ons"
                showDates={showDates.length > 1 ? showDates : undefined}
              >
                Add these to my enquiry
              </EnquiryTrigger>
            </div>

            <div className="mt-8 rounded-2xl border border-accent-gold/30 bg-surface/40 p-6">
              <h3 className="font-serif text-lg text-text-primary">Concert tickets</h3>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-text-secondary">
                {CONCERT_TICKETS_LINE}
                {showStarlightClause ? ` ${STARLIGHT_TICKETS_CLAUSE}` : ""}
              </p>
              {officialEventUrl && (
                <a
                  href={officialEventUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-sm text-accent-gold-ink underline underline-offset-2"
                >
                  Official event page →
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Customise note + WhatsApp CTA */}
      <section className="border-t border-border bg-background">
        <div className="container-x mx-auto max-w-6xl py-12">
          <div className="rounded-2xl border border-accent-gold/50 bg-accent-gold/5 p-6 text-center">
            <p className="mx-auto max-w-2xl font-serif text-lg leading-relaxed text-text-primary">
              {CUSTOMISE_NOTE}
            </p>
            <div className="mt-4 flex justify-center">
              <WhatsAppPreferences
                page={page}
                mode="customise"
                triggerLabel={CUSTOMISE_CTA}
                triggerClassName="syren-btn"
                eventTitle={packages[0]?.name ?? cta.bookingTitle}
                showDates={showDates.length > 1 ? showDates : undefined}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Getting there — transfers strip + how to get there */}
      <section className="section border-t border-border bg-surface/20">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-2xl text-text-primary md:text-3xl">
            Getting there and your transfers
          </h2>
          <div className="mt-4 grid gap-2 text-sm text-text-secondary">
            <p>Arrival — private airport pickup with meet and greet.</p>
            <p>Event nights — private festival transfers (hotel to venue and back).</p>
            <p>Departure — private airport drop-off.</p>
          </div>
          <div className="mt-5">
            <VehicleSelector variant="compact" />
          </div>
          <div className="mt-5 space-y-3 leading-relaxed text-text-secondary">{howToGetThere}</div>
        </div>
      </section>

      {/* How booking works */}
      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-2xl text-text-primary md:text-3xl">How booking works</h2>
          <ol className="mt-4 space-y-3">
            {bookingSteps.map((step, index) => (
              <li key={step} className="flex gap-3 text-text-secondary">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-accent-gold/50 text-xs font-semibold text-accent-gold-ink">
                  {index + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ — mirrors the FAQPage JSON-LD on the page */}
      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-2xl text-text-primary md:text-3xl">
            Frequently asked questions
          </h2>
          <div className="mt-4 border-t border-border">
            {faqs.map((faq) => (
              <details key={faq.question} className="group border-b border-border">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5">
                  <span className="font-serif text-lg text-text-primary transition-colors group-hover:text-accent-gold-ink">
                    {faq.question}
                  </span>
                  <span
                    className="shrink-0 text-xl leading-none text-text-secondary transition-transform duration-300 group-open:rotate-45 group-hover:text-accent-gold-ink"
                    aria-hidden
                  >
                    +
                  </span>
                </summary>
                <div className="pb-5 leading-relaxed text-text-secondary">
                  <p>{faq.answer}</p>
                  {faq.link && (
                    <Link
                      href={faq.link.href}
                      className="mt-1 inline-block text-accent-gold-ink underline underline-offset-2"
                    >
                      {faq.link.label}
                    </Link>
                  )}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <FestivalEnquiryCta
        page={page}
        heading={cta.heading}
        body={cta.body}
        buttonLabel={cta.buttonLabel}
        bookingTitle={cta.bookingTitle}
        bookingSlug={cta.bookingSlug}
        whatsappMessage={cta.whatsappMessage}
        packageId={cta.packageId}
        showDates={showDates.length > 1 ? showDates : undefined}
      />

      {/* Related links + sources + last updated */}
      <section className="section bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-2xl text-text-primary">Keep planning</h2>
          <div className="mt-5 flex flex-wrap gap-3">
            {related.map((link) => (
              <Link key={link.href} href={link.href} className="syren-btn-secondary">
                {link.label}
              </Link>
            ))}
          </div>
          {sources && sources.length > 0 && (
            <p className="mt-8 text-sm text-text-secondary">
              Sources:{" "}
              {sources.map((source, index) => (
                <span key={source.href}>
                  {index > 0 && ", "}
                  <a
                    href={source.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent-gold-ink underline underline-offset-2"
                  >
                    {source.label}
                  </a>
                </span>
              ))}
            </p>
          )}
          <p className="mt-4 border-t border-border pt-4 text-sm text-text-secondary">
            Last updated: {lastReviewed}
          </p>
        </div>
      </section>
    </>
  );
}
