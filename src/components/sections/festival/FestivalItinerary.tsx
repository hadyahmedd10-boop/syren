import ItineraryAccordion from "@/components/ui/ItineraryAccordion";
import type { FestivalPackage } from "@/data/festivalPackages";
import { PACKAGE_OPTIONAL_EXPERIENCES_LINE } from "@/data/festivalPackages";

type Props = {
  packages: FestivalPackage[];
};

/**
 * Day-by-day itinerary for each tier, rendered with the shared
 * ItineraryAccordion. Optional days are badged "Optional" and confirmed guided
 * days "Included". Region "other" itineraries carry the optional-experiences note.
 */
export default function FestivalItinerary({ packages }: Props) {
  if (packages.length === 0) return null;

  const showOptionalLine = packages.some((pkg) => pkg.region === "other");

  return (
    <>
      {packages.map((pkg) => (
        <ItineraryAccordion
          key={pkg.id}
          title={`${pkg.name} — ${pkg.lengthLabel}`}
          subtitle="Day by day"
          items={pkg.itinerary.map((day) => ({
            id: `${pkg.id}-day-${day.day}`,
            day: day.day,
            title: day.title,
            description: day.description,
            tag: day.badge,
          }))}
        />
      ))}
      {showOptionalLine && (
        <p className="mt-2 text-center text-sm text-text-secondary">
          {PACKAGE_OPTIONAL_EXPERIENCES_LINE}
        </p>
      )}
    </>
  );
}
