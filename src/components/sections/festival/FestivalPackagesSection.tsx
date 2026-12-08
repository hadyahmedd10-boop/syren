import Link from "next/link";
import {
  CUSTOMISE_CTA,
  CUSTOMISE_NOTE,
  FESTIVAL_TICKETS_COPY,
  PACKAGE_NOTES,
  formatPackagePrice,
  getPackagesByEventSlug,
  packageComparison,
} from "@/data/festivalPackages";
import FestivalPackageCard from "./FestivalPackageCard";
import PackageComparisonTable from "./PackageComparisonTable";
import FestivalItinerary from "./FestivalItinerary";
import WhatsAppPreferences from "@/components/forms/WhatsAppPreferences";

type Props = {
  eventSlug: string;
  page: string;
  heading?: string;
  intro?: string;
  /** Optional link to the event's landing page (set from the event detail page). */
  guideHref?: string;
  guideLabel?: string;
  /** Rendered instead of the grid when the festival has no published packages. */
  emptyNotice?: React.ReactNode;
};

export default function FestivalPackagesSection({
  eventSlug,
  page,
  heading = "Festival travel packages",
  intro,
  guideHref,
  guideLabel,
  emptyNotice,
}: Props) {
  const packages = getPackagesByEventSlug(eventSlug);

  if (packages.length === 0) {
    return emptyNotice ? (
      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">{emptyNotice}</div>
      </section>
    ) : null;
  }

  const region = packages[0].region;
  const comparison = packageComparison(region);
  const showDates = Array.from(
    new Set(packages.flatMap((pkg) => pkg.stayWindows.map((w) => w.showDate)))
  );
  const priceOnRequest = packages.every((pkg) => formatPackagePrice(pkg) === "Price on request");

  return (
    <section
      id="packages"
      className="section border-t border-border bg-background scroll-mt-24"
    >
      <div className="container-x mx-auto max-w-6xl">
        <h2 className="font-serif text-3xl md:text-4xl text-text-primary">{heading}</h2>
        {intro && (
          <p className="mt-3 max-w-3xl text-text-secondary leading-relaxed">{intro}</p>
        )}

        {/* Comparison table — above the tier cards */}
        <div className="mt-8">
          <h3 className="mb-3 font-serif text-lg text-text-primary">Compare the two tiers</h3>
          <PackageComparisonTable rows={comparison} />
        </div>

        {/* Tier cards */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {packages.map((pkg) => (
            <FestivalPackageCard key={pkg.id} pkg={pkg} page={page} />
          ))}
        </div>

        {/* Day-by-day itineraries */}
        <div className="mt-12">
          <h3 className="mb-2 font-serif text-2xl text-text-primary">
            What your trip looks like
          </h3>
          <p className="max-w-3xl text-text-secondary leading-relaxed">
            {packages.length > 1
              ? "Each tier runs on the same show night. Here is how the days are arranged."
              : "Here is how the days are arranged."}
          </p>
          <div className="-mx-4 mt-4 sm:-mx-6 md:mx-0">
            <FestivalItinerary packages={packages} />
          </div>
        </div>

        {/* Customise note — gold border box under the itinerary, above the FAQ */}
        <div className="mt-8 rounded-2xl border border-accent-gold/50 bg-accent-gold/5 p-6 text-center">
          <p className="mx-auto max-w-2xl font-serif text-lg leading-relaxed text-text-primary">
            {CUSTOMISE_NOTE}
          </p>
          <div className="mt-4 flex justify-center">
            <WhatsAppPreferences
              page={page}
              mode="customise"
              triggerLabel={CUSTOMISE_CTA}
              triggerClassName="syren-btn"
              eventTitle={packages[0].name}
              showDates={showDates.length > 1 ? showDates : undefined}
            />
          </div>
        </div>

        {/* Notes shown on every package page */}
        <ul className="mt-6 space-y-2 text-sm text-text-secondary">
          {PACKAGE_NOTES.map((note) => (
            <li key={note}>• {note}</li>
          ))}
        </ul>

        {guideHref && (
          <Link
            href={guideHref}
            className="mt-6 inline-block text-sm text-accent-gold-ink underline underline-offset-2"
          >
            {guideLabel}
          </Link>
        )}
        <p className="mt-6 text-sm text-text-secondary">
          {priceOnRequest
            ? "Package inclusions are confirmed in writing before any payment. \u201cPrice on request\u201d means we quote you directly once your hotel and dates are confirmed."
            : "Package inclusions are confirmed in writing before any payment."}
        </p>
      </div>
    </section>
  );
}
