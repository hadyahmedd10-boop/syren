/**
 * Optional add-ons offered with every travel package.
 *
 * Add-ons are never included in the package price and are quoted together with
 * the package. No prices or hotel names appear here. Each add-on links to its
 * page where one exists, and every one can be ticked in the enquiry sheet.
 */

import { excursions } from "./excursions";

export interface PackageAddOn {
  id: string;
  label: string;
  /** Link to the add-on's own page, when one exists. */
  href?: string;
}

/** The named add-ons the owner has approved. */
const NAMED_ADDONS: PackageAddOn[] = [
  { id: "khan-el-khalili-evening", label: "Khan el-Khalili evening tour with a coffee stop" },
  {
    id: "grand-egyptian-museum",
    label: "Grand Egyptian Museum",
    href: "/excursions/giza-pyramids-grand-egyptian-museum",
  },
  { id: "old-cairo-by-night", label: "Old Cairo by night", href: "/excursions/tanoura-night-old-cairo" },
  { id: "saqqara-dahshur", label: "Saqqara and Dahshur", href: "/excursions/saqqara-dahshur-pyramids" },
  { id: "nile-dinner-cruise", label: "Nile dinner cruise", href: "/excursions/nile-maxim-dinner-cruise" },
  { id: "lunch-pyramids-view", label: "Lunch with a Pyramids view" },
];

function isCairoOrGiza(excursion: (typeof excursions)[number]): boolean {
  const city = (excursion.city ?? "").toLowerCase();
  const dest = (excursion.destinationSlug ?? "").toLowerCase();
  return city.includes("cairo") || city.includes("giza") || dest === "cairo";
}

/** Every named add-on plus any Cairo or Giza excursion not already listed. */
export const PACKAGE_ADDONS: PackageAddOn[] = (() => {
  const covered = new Set(NAMED_ADDONS.map((addon) => addon.href).filter(Boolean) as string[]);
  const extra: PackageAddOn[] = excursions
    .filter(isCairoOrGiza)
    .filter((excursion) => !covered.has(`/excursions/${excursion.slug}`))
    .map((excursion) => ({
      id: excursion.slug,
      label: excursion.title,
      href: `/excursions/${excursion.slug}`,
    }));
  return [...NAMED_ADDONS, ...extra];
})();

/** Add-on id → label, for building the enquiry payload and WhatsApp summary. */
export const ADDON_LABELS: Record<string, string> = Object.fromEntries(
  PACKAGE_ADDONS.map((addon) => [addon.id, addon.label])
);
