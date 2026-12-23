import Link from "next/link";
import FestivalPackagesGrid from "./FestivalPackagesGrid";
import FestivalItinerary from "./FestivalItinerary";
import PackageComparisonTable from "./PackageComparisonTable";
import FestivalEnquiryCta from "./FestivalEnquiryCta";
import FestivalTestimonials from "./FestivalTestimonials";
import WhatsAppPreferences from "@/components/forms/WhatsAppPreferences";
import EnquiryTrigger from "@/components/forms/EnquiryTrigger";
import VehicleSelector from "@/components/ui/VehicleSelector";
import {
  CUSTOMISE_CTA,
  CUSTOMISE_NOTE,
  FULL_EXPERIENCE,
  PACKAGE_ADDONS,
  PACKAGE_NOT_INCLUDED,
  PACKAGE_NOTES,
  TIER_TEMPLATES,
  formatPackagePrice,
  packageComparison,
} from "@/data/festivalPackages";
import { CONCERT_TICKETS_LINE, STARLIGHT_TICKETS_CLAUSE } from "@/config/claims";
import { getMergedPackagesByEventSlug } from "@/lib/packageStore";
import { getOfficialEventUrl } from "@/lib/festivalMeta";
import { LAST_REVIEWED_LABEL, type Faq } from "@/lib/festivalSeo";

type ShowOption = { value: string; label: string };

type Props = {
  eventSlug: string;
  page: string;
  packagesHeading?: string;
  packagesIntro?: string;
  /** Lead paragraph under the Packages heading — the event's one-line promise. */
  summary?: string;
  /** Rendered in place of the tier cards when the event has no packages. */
  emptyNotice?: React.ReactNode;
  /** The selectable show nights — two or more renders the toggle (§2.2). */
  showOptions?: ShowOption[];
  showDateHeading?: string;
  showDateBody?: string;
  /** Event details block — key facts, official link, coordinator line, windows. */
  eventDetails?: React.ReactNode;
  whereToStay: React.ReactNode;
  whereToStayHeading?: string;
  /** "Planning from the US or UK" block. */
  planning?: React.ReactNode;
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
 * Renders below the hero + PathChooser in a fixed, data-driven order (§2.1):
 *  1. Packages (with the show-night toggle)
 *  2. Package comparison
 *  3. Itinerary
 *  4. Testimonials
 *  5. Event details
 *  6. Where to stay / planning / transfers / add-ons / not included
 *  7. How booking works, FAQ, final CTA, keep-planning links, last updated
 */
export default function PackageSections({
  eventSlug,
  page,
  packagesHeading = "Travel packages",
  packagesIntro,
  summary,
  emptyNotice,
  showOptions,
  showDateHeading,
  showDateBody,
  eventDetails,
  whereToStay,
  whereToStayHeading = "Where to stay",
  planning,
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
  // Only offer the show-night toggle when the event genuinely has two show
  // nights to choose between (§2.2). A single date or a single range hides it.
  const distinctShowNights = Array.from(
    new Set(packages.flatMap((pkg) => pkg.stayWindows.map((w) => w.showDate)))
  );
  const toggleOptions = distinctShowNights.length > 1 ? showOptions : undefined;
  const showDates = Array.from(
    new Set(packages.flatMap((pkg) => pkg.stayWindows.map((w) => w.showDate)))
  );
  const priceOnRequest = packages.every((pkg) => formatPackagePrice(pkg) === "Price on request");
  const officialEventUrl = getOfficialEventUrl(eventSlug);
  const showStarlightClause = eventSlug === "starlight-festival-2027";

  const byTier = Object.fromEntries(packages.map((pkg) => [pkg.tier, pkg]));
  const tierMeta = {
    essentials: {
      label: TIER_TEMPLATES.essentials.label,
      price: byTier.essentials ? formatPackagePrice(byTier.essentials) : undefined,
    },
    signature: {
      label: TIER_TEMPLATES.signature.label,
      price: byTier.signature ? formatPackagePrice(byTier.signature) : undefined,
    },
    full: {
      label: FULL_EXPERIENCE.name,
      price: "Custom quote",
    },
  };

  return (
    <>
      {/* 1. Travel packages (with the show-night toggle) */}
      <section id="packages" className="section border-t border-border bg-background scroll-mt-24">
        <div className="container-x mx-auto max-w-6xl">
          <h2 className="font-serif text-3xl md:text-4xl text-text-primary">{packagesHeading}</h2>
          {summary && (
            <p className="mt-3 max-w-3xl text-lg leading-relaxed text-text-secondary">{summary}</p>
          )}
          {packagesIntro && (
            <p className="mt-3 max-w-3xl text-text-secondary leading-relaxed">{packagesIntro}</p>
          )}

          {hasPackages ? (
            <div className="mt-8">
              <FestivalPackagesGrid
                packages={packages}
                page={page}
                eventSlug={eventSlug}
                showOptions={toggleOptions}
                showHeading={showDateHeading}
                showBody={showDateBody}
              />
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
        </div>
      </section>

      {/* 2. Comparison */}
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
                tiers={tierMeta}
                showSignature={showSignature}
                showFull={showFull}
                eventSlug={eventSlug}
                page={page}
              />
            </div>
            <p className="mt-4 text-sm text-text-secondary">
              {priceOnRequest
                ? "Package inclusions are confirmed in writing before any payment. \u201cPrice on request\u201d means we quote you directly once your hotel and dates are confirmed."
                : "Package inclusions are confirmed in writing before any payment."}
            </p>
          </div>
        </section>
      )}

      {/* 3. Itinerary (tabs per tier) */}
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

      {/* 4. Testimonials — real, verbatim reviews only */}
      <FestivalTestimonials
        eventSlug={eventSlug}
        eventName={packages[0]?.name}
        productLine="private"
      />

      {/* 5. Event details */}
      {eventDetails && (
        <section id="event-details" className="section border-t border-border bg-background scroll-mt-24">
          <div className="container-x mx-auto max-w-4xl space-y-6">
            <h2 className="font-serif text-3xl md:text-4xl text-text-primary">Event details</h2>
            {eventDetails}
          </div>
        </section>
      )}

      {/* 6. Where to stay */}
      <section id="where-to-stay" className="section border-t border-border bg-surface/20 scroll-mt-24">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-3xl md:text-4xl text-text-primary">{whereToStayHeading}</h2>
          <div className="mt-3 space-y-3 leading-relaxed text-text-secondary">{whereToStay}</div>
        </div>
      </section>

      {/* 7. Planning from the US or UK */}
      {planning && (
        <section className="section border-t border-border bg-background">
          <div className="container-x mx-auto max-w-4xl">{planning}</div>
        </section>
      )}

      {/* 8. Getting there and your transfers */}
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

      {/* 9. Optional add-ons */}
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

      {/* 10. Not included */}
      {hasPackages && (
        <section className="border-t border-border bg-surface/20">
          <div className="container-x mx-auto max-w-6xl py-10">
            <h2 className="font-serif text-2xl text-text-primary">Not included</h2>
            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-text-secondary">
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

      {/* How booking works */}
      <section id="booking" className="section border-t border-border bg-background scroll-mt-24">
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
      <section className="section border-t border-border bg-surface/20">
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
