import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPackagesByEventSlug } from "@/data/festivalPackages";
import FestivalPackageCard from "./FestivalPackageCard";

type Props = {
  eventSlug: string;
  page: string;
  heading?: string;
  intro?: string;
  /** Landing page that carries the full itinerary and comparison. */
  guideHref?: string;
  guideLabel?: string;
  /** Rendered instead of the grid when the festival has no published packages. */
  emptyNotice?: React.ReactNode;
};

/**
 * The compact "Travel packages" block used on the event detail page
 * (/events/[slug]). It shows the tier cards only and links to the full travel
 * guide, where the itinerary and comparison live — no duplicate blocks here.
 */
export default function FestivalPackagesSection({
  eventSlug,
  page,
  heading = "Travel packages",
  intro,
  guideHref,
  guideLabel = "See itinerary and comparison",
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

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {packages.map((pkg) => (
            <FestivalPackageCard key={pkg.id} pkg={pkg} page={page} />
          ))}
        </div>

        {guideHref && (
          <Link href={guideHref} className="syren-btn mt-8 inline-flex">
            {guideLabel} <ArrowRight size={16} className="ml-2" aria-hidden />
          </Link>
        )}
      </div>
    </section>
  );
}
