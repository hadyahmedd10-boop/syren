"use client";

/**
 * "What's included" dialog for a festival package card (§6 PASS 4).
 *
 * The checklist is generated from the same per-tier inclusion data that used to
 * feed the removed comparison table (`packageComparison`), so nothing here is
 * hand-typed or invented. Rendered as a native `<dialog>`: focus is trapped,
 * Esc / the close button / a backdrop click dismiss it, and focus returns to the
 * trigger on close. Becomes a bottom sheet under `sm` and a centred dialog above.
 */

import { useEffect, useRef, useState } from "react";
import {
  BedDouble,
  Car,
  Check,
  Headphones,
  Info,
  Minus,
  Sparkles,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  type ComparisonCell,
  type PackageTier,
  packageComparison,
} from "@/data/festivalPackages";
import { buildWhatsAppUrl } from "@/config/whatsapp";
import { track } from "@/lib/analytics";
import EnquiryTrigger from "@/components/forms/EnquiryTrigger";

const GROUP_ICON: Record<string, LucideIcon> = {
  Stay: BedDouble,
  "Getting around": Car,
  Experiences: Sparkles,
  Support: Headphones,
};

type Props = {
  /** Short event name, e.g. "Anyma". */
  eventName: string;
  eventSlug: string;
  tier: PackageTier;
  tierLabel: string;
  region: "giza" | "other";
  /** e.g. "3 nights". */
  nightsLabel: string;
  packageId: string;
  page: string;
  /** The show night selected on the page, carried into the enquiry (§2.2). */
  showDates?: string[];
};

/** A cell that is neither a yes / no / optional flag carries display text. */
function isTextCell(cell: ComparisonCell): boolean {
  return cell !== "yes" && cell !== "no" && cell !== "optional";
}

export default function PackageInclusionsDialog({
  eventName,
  eventSlug,
  tier,
  tierLabel,
  region,
  nightsLabel,
  packageId,
  page,
  showDates,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  // Grouped inclusion data for this tier, minus the Tickets group (tickets are
  // stated once per page in the "Concert tickets" block, not per modal).
  const contentGroups = packageComparison(region, nightsLabel).filter(
    (group) => group.group !== "Tickets"
  );
  const allRows = contentGroups.flatMap((group) =>
    group.rows.map((row) => ({ group: group.group, row }))
  );
  const ADD_ON_LABEL = "Optional tour add-ons";
  // A row that only the bespoke Full Experience includes — never shown as
  // "Not in this package" for Essentials or Signature (§F.1).
  const isFullExperienceOnly = (row: (typeof allRows)[number]["row"]) =>
    (row.full === "yes" || row.full === "optional") &&
    row.essentials === "no" &&
    row.signature === "no";

  const included = contentGroups
    .map((group) => ({
      group: group.group,
      rows: group.rows.filter(
        (row) =>
          row[tier] !== "no" && row.label !== ADD_ON_LABEL && !isFullExperienceOnly(row)
      ),
    }))
    .filter((group) => group.rows.length > 0);

  const addOnRows = allRows.filter(({ row }) => row.label === ADD_ON_LABEL);
  const fullExperienceRows =
    tier === "full" ? [] : allRows.filter(({ row }) => isFullExperienceOnly(row));
  const notIncluded = allRows
    .filter(({ row }) => row[tier] === "no" && !isFullExperienceOnly(row))
    .map(({ row }) => row.label);

  const subtitle = eventName === tierLabel ? eventName : `${eventName} · ${tierLabel}`;
  const waHref = buildWhatsAppUrl({
    intent: eventName,
    productLine: "private",
    packageName: tierLabel,
  });

  // Clear the body-scroll lock whenever the dialog closes by any means.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => {
      setIsOpen(false);
      document.documentElement.style.overflow = "";
    };
    dialog.addEventListener("close", onClose);
    return () => {
      dialog.removeEventListener("close", onClose);
      document.documentElement.style.overflow = "";
    };
  }, []);

  const openDialog = () => {
    track("inclusions_opened", { event_slug: eventSlug, tier, product_line: "private" });
    document.documentElement.style.overflow = "hidden";
    setIsOpen(true);
    dialogRef.current?.showModal();
  };

  const closeDialog = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        className="syren-text-btn"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={openDialog}
      >
        <Info size={14} aria-hidden />
        What&apos;s included
      </button>

      <dialog
        ref={dialogRef}
        role="dialog"
        aria-labelledby={`inclusions-title-${packageId}`}
        onClick={(event) => {
          if (event.target === dialogRef.current) closeDialog();
        }}
        className="mt-auto mb-0 mx-auto max-h-[90vh] w-full max-w-none rounded-t-2xl border border-border bg-background p-0 text-text-primary shadow-2xl backdrop:bg-black/60 motion-safe:transition-transform sm:m-auto sm:max-w-lg sm:rounded-2xl"
      >
        <div className="flex max-h-[90vh] flex-col motion-safe:animate-[none]">
          {/* Header band — deep royal blue surface, gold hairline. */}
          <div className="on-dark flex items-start justify-between gap-4 rounded-t-2xl border-b border-[var(--dialog-hairline)] bg-[var(--dialog-header-bg)] px-5 py-4">
            <div>
              <p
                id={`inclusions-title-${packageId}`}
                className="font-serif text-xl text-text-primary"
              >
                {tierLabel}
              </p>
              <p className="mt-0.5 text-xs text-text-secondary">{subtitle}</p>
            </div>
            <button
              type="button"
              onClick={closeDialog}
              aria-label="Close"
              className="-mr-1 shrink-0 rounded-full p-1.5 text-text-primary transition-colors hover:bg-white/10"
            >
              <X size={20} aria-hidden />
            </button>
          </div>

          {/* Scrollable body */}
          <div className="overflow-y-auto px-5 py-4">
            <h3 className="font-serif text-lg text-text-primary">Included</h3>

            {included.map(({ group, rows }) => {
              const Icon = GROUP_ICON[group] ?? Sparkles;
              return (
                <div key={group} className="mt-4">
                  <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-text-secondary">
                    <Icon size={14} className="text-accent-gold-ink" aria-hidden />
                    {group}
                  </p>
                  <ul className="mt-2 space-y-2">
                    {rows.map((row) => {
                      const cell = row[tier];
                      const value = isTextCell(cell)
                        ? String(cell)
                        : cell === "optional"
                          ? "Optional"
                          : null;
                      return (
                        <li key={row.label} className="flex gap-2 text-sm text-text-primary">
                          <Check
                            size={16}
                            className="mt-0.5 shrink-0 text-accent-gold-ink"
                            aria-hidden
                          />
                          <span>
                            {row.label}
                            {value && <span className="text-text-secondary"> — {value}</span>}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}

            {addOnRows.length > 0 && (
              <div className="mt-6 border-t border-border pt-4">
                <h3 className="font-serif text-lg text-text-primary">Add-ons (quoted separately)</h3>
                <ul className="mt-2 space-y-2">
                  {addOnRows.map(({ row }) => (
                    <li key={row.label} className="flex gap-2 text-sm text-text-primary">
                      <Sparkles size={16} className="mt-0.5 shrink-0 text-accent-gold-ink" aria-hidden />
                      <span>
                        {row.label}
                        <span className="text-text-secondary"> — quoted separately</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {fullExperienceRows.length > 0 && (
              <div className="mt-6 border-t border-border pt-4">
                <h3 className="font-serif text-lg text-text-primary">
                  Available in Egypt, the full experience
                </h3>
                <ul className="mt-2 space-y-2">
                  {fullExperienceRows.map(({ row }) => (
                    <li key={row.label} className="flex gap-2 text-sm text-text-secondary">
                      <Sparkles size={16} className="mt-0.5 shrink-0 text-accent-gold-ink" aria-hidden />
                      <span>{row.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {notIncluded.length > 0 && (
              <div className="mt-6 border-t border-border pt-4">
                <h3 className="font-serif text-lg text-text-primary">Not in this package</h3>
                <ul className="mt-2 space-y-2">
                  {notIncluded.map((label) => (
                    <li key={label} className="flex gap-2 text-sm text-text-secondary">
                      <Minus size={16} className="mt-0.5 shrink-0 text-text-secondary" aria-hidden />
                      <span>{label}</span>
                    </li>
                  ))}
                </ul>
                <a
                  href="#not-included"
                  onClick={closeDialog}
                  className="mt-3 inline-block text-sm text-accent-gold-ink underline underline-offset-2"
                >
                  See what&apos;s not included for every package
                </a>
              </div>
            )}
          </div>

          {/* Fixed footer */}
          <div className="border-t border-border px-5 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <div className="flex flex-col gap-3 sm:flex-row">
              <EnquiryTrigger
                className="syren-btn w-full justify-center"
                experienceTitle={subtitle}
                experienceSlug={packageId}
                page={page}
                sourceTag="package_inclusions"
                defaultPackage={tier}
                showDates={showDates}
                onOpen={closeDialog}
              >
                Start planning my trip
              </EnquiryTrigger>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="syren-btn-secondary w-full justify-center"
              >
                Ask on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
