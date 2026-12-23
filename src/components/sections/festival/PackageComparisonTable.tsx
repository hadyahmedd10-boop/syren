"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BedDouble,
  Car,
  Check,
  Headphones,
  Minus,
  Sparkles,
  Ticket,
  type LucideIcon,
} from "lucide-react";
import type { ComparisonCell, PackageComparisonGroup } from "@/data/festivalPackages";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

type TierKey = "essentials" | "signature" | "full";

type TierMeta = {
  key: TierKey;
  label: string;
  price?: string;
  /** A short column note, e.g. Signature's "Adds the Pyramids day". */
  note?: string;
};

type Props = {
  groups: PackageComparisonGroup[];
  /** Per-tier label / price / note, supplied by the page (prices come from data). */
  tiers?: Partial<Record<TierKey, { label?: string; price?: string; note?: string }>>;
  /** Signature renders only for "giza" events (or an explicit override). */
  showSignature?: boolean;
  /** The Full Experience renders for every event. */
  showFull?: boolean;
  eventSlug?: string;
  page?: string;
  /** CTA target for the tier cards. Defaults to the on-page packages. */
  ctaHref?: string;
  className?: string;
};

const GROUP_ICON: Record<string, LucideIcon> = {
  Stay: BedDouble,
  "Getting around": Car,
  Experiences: Sparkles,
  Support: Headphones,
  Tickets: Ticket,
};

/** A check, a dash or a themed pill — identical on desktop and mobile. */
function Cell({ value }: { value: ComparisonCell }) {
  if (value === "yes") {
    return (
      <span className="inline-flex items-center justify-center gap-1 text-accent-gold-ink">
        <Check size={16} aria-hidden />
        <span className="sr-only">Included</span>
      </span>
    );
  }
  if (value === "no") {
    return (
      <span className="inline-flex items-center justify-center gap-1 text-text-secondary/50">
        <Minus size={16} aria-hidden />
        <span className="sr-only">Not included</span>
      </span>
    );
  }
  if (value === "optional") {
    return (
      <span className="inline-flex rounded-full bg-royal-blue/12 px-2.5 py-1 text-xs text-royal-blue">
        Optional / On request
      </span>
    );
  }
  // A free-text cell. Longer notes become a royal-blue pill with a tooltip, so
  // the full wording is available on hover and on tap without breaking the grid.
  const isNote = value.length > 22 || /request/i.test(value);
  if (isNote) {
    return (
      <span
        title={value}
        className="inline-flex max-w-full rounded-full bg-royal-blue/12 px-2.5 py-1 text-left text-xs text-royal-blue"
      >
        {value}
      </span>
    );
  }
  return <span className="text-text-primary">{value}</span>;
}

/**
 * The single, responsive package comparison (§2.5). One data-driven component:
 * a sticky header of tier cards on desktop and a tier switcher on mobile, with
 * grouped rows (Stay, Getting around, Experiences, Support, Tickets) that share
 * the same cells in both layouts — no duplicated list.
 */
export default function PackageComparisonTable({
  groups,
  tiers,
  showSignature = true,
  showFull = true,
  eventSlug,
  page,
  ctaHref = "#packages",
  className = "",
}: Props) {
  const activeTiers: TierMeta[] = [
    {
      key: "essentials",
      label: tiers?.essentials?.label ?? "Essentials",
      price: tiers?.essentials?.price,
      note: tiers?.essentials?.note,
    },
    ...(showSignature
      ? [
          {
            key: "signature" as TierKey,
            label: tiers?.signature?.label ?? "Signature",
            price: tiers?.signature?.price,
            note: tiers?.signature?.note ?? "Adds the Pyramids day",
          },
        ]
      : []),
    ...(showFull
      ? [
          {
            key: "full" as TierKey,
            label: tiers?.full?.label ?? "Egypt, the full experience",
            price: tiers?.full?.price ?? "Custom quote",
            note: tiers?.full?.note,
          },
        ]
      : []),
  ];

  const [selected, setSelected] = useState<TierKey>(activeTiers[0].key);

  if (groups.length === 0) return null;

  const showTabs = activeTiers.length > 1;

  const cta = (
    <Link
      href={ctaHref}
      onClick={() =>
        track("package_cta_click", {
          tier: selected,
          product_line: "private",
          event_slug: eventSlug,
          source: page,
        })
      }
      className="syren-btn-secondary mt-2 inline-flex w-full justify-center text-xs"
    >
      Start planning my trip
    </Link>
  );

  return (
    <div className={cn("overflow-hidden rounded-2xl border border-border", className)} role="table">
      {/* Mobile tier switcher */}
      {showTabs && (
        <div
          role="tablist"
          aria-label="Choose a package to compare"
          className="flex gap-2 overflow-x-auto border-b border-border bg-background p-3 lg:hidden"
        >
          {activeTiers.map((tier) => {
            const isActive = tier.key === selected;
            return (
              <button
                key={tier.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setSelected(tier.key);
                  track("comparison_tab_changed", {
                    tier: tier.key,
                    product_line: "private",
                    event_slug: eventSlug,
                    source: page,
                  });
                }}
                className={cn(
                  "min-h-[44px] shrink-0 rounded-full border px-4 text-sm transition-colors",
                  isActive
                    ? "border-accent-gold bg-accent-gold/15 text-accent-gold-ink"
                    : "border-border text-text-secondary hover:border-accent-gold/50"
                )}
              >
                {tier.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Header — sticky tier cards on desktop */}
      <div
        role="row"
        className="sticky top-20 z-20 hidden border-b border-border bg-background/95 backdrop-blur lg:flex"
      >
        <div className="w-2/5 shrink-0 px-4 py-4 text-[11px] font-medium uppercase tracking-[0.15em] text-text-secondary">
          What&apos;s included
        </div>
        {activeTiers.map((tier) => (
          <div
            key={tier.key}
            role="columnheader"
            className={cn(
              "flex-1 border-l border-border px-4 py-4 text-center",
              tier.key === "signature" && "bg-accent-gold/5"
            )}
          >
            <p className="font-serif text-base text-text-primary">{tier.label}</p>
            {tier.price && <p className="mt-1 text-sm text-accent-gold-ink">{tier.price}</p>}
            {tier.note && <p className="mt-1 text-[11px] text-text-secondary">{tier.note}</p>}
            {cta}
          </div>
        ))}
      </div>

      {/* Grouped rows */}
      {groups.map((group, groupIndex) => {
        const Icon = GROUP_ICON[group.group] ?? Sparkles;
        return (
          <div key={group.group} role="rowgroup">
            <div
              className={cn(
                "flex items-center gap-2 border-b border-border px-4 py-2",
                groupIndex % 2 === 0 ? "bg-surface/40" : "bg-surface/25"
              )}
            >
              <Icon size={15} className="text-royal-blue" aria-hidden />
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-text-primary">
                {group.group}
              </span>
            </div>

            {group.rows.map((row, rowIndex) => (
              <div
                key={`${group.group}-${row.label}`}
                role="row"
                className={cn(
                  "flex flex-col border-b border-border/60 last:border-0 lg:flex-row",
                  rowIndex % 2 === 1 ? "bg-surface/20" : "bg-transparent"
                )}
              >
                <div
                  role="rowheader"
                  className="px-4 py-3 text-sm text-text-secondary lg:w-2/5 lg:shrink-0"
                >
                  {row.label}
                </div>
                {activeTiers.map((tier) => (
                  <div
                    key={tier.key}
                    role="cell"
                    className={cn(
                      "px-4 pb-3 pt-0 lg:flex-1 lg:border-l lg:border-border lg:py-3 lg:text-center",
                      selected === tier.key ? "block" : "hidden lg:block",
                      tier.key === "signature" && "lg:bg-accent-gold/5"
                    )}
                  >
                    <Cell value={row[tier.key]} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
