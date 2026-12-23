"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import type { FestivalPackage, PackageStatus } from "@/data/festivalPackages";
import {
  FULL_EXPERIENCE,
  PRICE_CONFIRMED_LINE,
  TIER_TEMPLATES,
  formatPackagePrice,
  getInspirationExperiences,
  getLandingPathForPackage,
} from "@/data/festivalPackages";
import { CONCERT_TICKETS_LINE } from "@/config/claims";
import { getFestivalTierImage } from "@/lib/festivalMeta";
import { waLink } from "@/config/whatsapp";
import { track } from "@/lib/analytics";
import EnquiryTrigger from "@/components/forms/EnquiryTrigger";
import PackageInclusionsDialog from "./PackageInclusionsDialog";
import {
  trackFestivalPackageView,
  trackWaitlistOpen,
  trackWaitlistSubmit,
  trackWhatsappClick,
} from "@/lib/track";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Deterministic formatter (locale-independent) so SSR and client markup match. */
function formatDayMonth(iso: string) {
  const [, m, d] = iso.split("-").map(Number);
  if (!m || !d) return iso;
  return `${d} ${MONTHS[m - 1]}`;
}

const CTA_LABEL: Record<PackageStatus, string> = {
  enquire: "Start planning my trip",
  available: "Check availability on WhatsApp",
  "sold-out": "Start planning my trip",
  ended: "This edition has ended",
};

/** Tier-specific crop + a subtle tier-tinted scrim so the three cards differ. */
const TIER_CROP: Record<string, string> = {
  essentials: "object-center",
  signature: "object-[center_28%]",
  full: "object-[center_72%]",
};
const TIER_TINT: Record<string, string> = {
  essentials: "bg-royal-blue/12",
  signature: "bg-accent-gold/12",
  full: "bg-royal-blue-deep/30",
};

type Props = {
  pkg: FestivalPackage;
  /** Page the card is rendered on, used for GA4 attribution. */
  page: string;
  /**
   * The show night currently selected by the package toggle (ISO date). When it
   * matches a stay window the card highlights that window and carries the date
   * into its WhatsApp and enquiry messages.
   */
  selectedShowDate?: string;
  className?: string;
};

export default function FestivalPackageCard({
  pkg,
  page,
  selectedShowDate,
  className = "",
}: Props) {
  const image = getFestivalTierImage(pkg.eventSlug, pkg.tier);
  const landingPath = getLandingPathForPackage(pkg);
  const priceLabel = formatPackagePrice(pkg);
  const isEnquire = pkg.status === "enquire" || pkg.status === "sold-out";
  const isAvailable = pkg.status === "available";
  const isEnded = pkg.status === "ended";
  const cardCopy = TIER_TEMPLATES[pkg.tier];
  const tierLabel = cardCopy.label;

  // The selected window (when a toggle is present) or the first window.
  const activeWindow =
    pkg.stayWindows.find((w) => w.showDate === selectedShowDate) ?? pkg.stayWindows[0];
  // When a show-night toggle is active, show only that window so the displayed
  // dates (and the WhatsApp/enquiry messages) follow the toggle (§2.2).
  const visibleWindows = selectedShowDate
    ? pkg.stayWindows.filter((w) => w.showDate === selectedShowDate)
    : pkg.stayWindows;
  const stayWindowsShown = visibleWindows.length > 0 ? visibleWindows : pkg.stayWindows;
  const selectedLabel = activeWindow ? formatDayMonth(activeWindow.showDate) : undefined;

  const whatsappMessage = selectedLabel
    ? `Hi Syren — I'd like to start planning the ${pkg.name} festival travel package for the ${selectedLabel} show.`
    : `Hi Syren — I'd like to start planning the ${pkg.name} festival travel package.`;
  const waHref = waLink(whatsappMessage);
  const isFlexibleStay = pkg.stayWindows.some((w) => w.flexible);

  // The event name (without the tier label) for the inclusions dialog header,
  // plus the nights label and the show night the dialog's enquiry carries.
  const eventName =
    tierLabel && pkg.name.endsWith(tierLabel)
      ? pkg.name.slice(0, pkg.name.length - tierLabel.length).trim() || pkg.name
      : pkg.name;
  const nightsLabel = `${activeWindow?.nights ?? pkg.nights} nights`;
  const dialogShowDates = activeWindow ? [activeWindow.showDate] : undefined;

  useEffect(() => {
    trackFestivalPackageView({ page, packageId: pkg.id, status: pkg.status });
  }, [page, pkg.id, pkg.status]);

  // The Full Experience is a bespoke, multi-destination journey with no fixed
  // nights. It gets its own layout (tagline, chips, steps, inspiration links)
  // on a distinct dark royal surface with a gold border (§2.4).
  if (pkg.tier === "full") {
    const journeys = getInspirationExperiences(3);
    return (
      <article
        className={`on-dark flex h-full flex-col overflow-hidden rounded-2xl border border-accent-gold/60 bg-[var(--royal-blue-deep)] shadow-card transition-transform duration-500 ease-out hover:-translate-y-[2px] ${className}`}
      >
        {image ? (
          <div className="relative aspect-[16/10] w-full overflow-hidden">
            <Image
              src={image}
              alt=""
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
              className="object-cover object-center"
            />
            <div className={`absolute inset-0 ${TIER_TINT.full}`} />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/60" />
            <div className="absolute left-3 top-3 z-10">
              <span className="rounded bg-accent-gold px-2 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-black">
                {tierLabel}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-center border-b border-accent-gold/30 px-5 py-3">
            <span className="rounded bg-accent-gold px-2 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-black">
              {tierLabel}
            </span>
          </div>
        )}

        <div className="flex flex-1 flex-col p-5 text-left">
          <h3 className="font-serif text-xl text-text-primary">{pkg.name}</h3>
          <p className="mt-2 font-serif text-lg italic text-accent-gold-ink">
            {FULL_EXPERIENCE.tagline}
          </p>

          <ul className="mt-4 flex flex-wrap gap-2">
            {FULL_EXPERIENCE.chips.map((chip) => (
              <li
                key={chip}
                className="rounded-full border border-accent-gold/50 px-3 py-1 text-xs text-accent-gold-ink"
              >
                {chip}
              </li>
            ))}
          </ul>

          <ol className="mt-5 space-y-2 text-sm text-text-secondary">
            {FULL_EXPERIENCE.steps.map((step, index) => (
              <li key={step} className="flex gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-accent-gold/50 text-xs font-semibold text-accent-gold-ink">
                  {index + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>

          <div className="mt-auto">
            <div className="mt-5">
              <EnquiryTrigger
                className="syren-btn w-full justify-center"
                experienceTitle={pkg.name}
                experienceSlug={pkg.id}
                page={page}
                sourceTag="full_experience"
                defaultPackage="full"
                onOpen={() => trackWaitlistOpen({ page, packageId: pkg.id })}
                onSubmitted={() => trackWaitlistSubmit({ page, packageId: pkg.id })}
              >
                {FULL_EXPERIENCE.cta}
              </EnquiryTrigger>
            </div>

            {journeys.length > 0 && (
              <div className="mt-5 border-t border-border pt-4">
                <h4 className="text-[11px] uppercase tracking-[0.2em] text-text-secondary">
                  {FULL_EXPERIENCE.journeysHeading}
                </h4>
                <ul className="mt-2 space-y-1 text-sm">
                  {journeys.map((journey) => (
                    <li key={journey.href}>
                      <Link
                        href={journey.href}
                        className="text-accent-gold-ink underline underline-offset-2"
                      >
                        {journey.label} →
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-5 flex items-baseline border-t border-border pt-4">
              <span className="font-serif text-lg text-accent-gold-ink">Custom quote</span>
            </div>

            <div className="mt-4 flex justify-center">
              <PackageInclusionsDialog
                eventName={eventName}
                eventSlug={pkg.eventSlug}
                tier={pkg.tier}
                tierLabel={tierLabel}
                region={pkg.region}
                nightsLabel={nightsLabel}
                packageId={pkg.id}
                page={page}
                showDates={dialogShowDates}
              />
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`syren-card syren-card-hover flex h-full flex-col overflow-hidden ${className}`}
    >
      {image ? (
        <div className="relative w-full overflow-hidden rounded-t-lg aspect-[16/10]">
          <Image
            src={image}
            alt=""
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className={`object-cover ${TIER_CROP[pkg.tier] ?? "object-center"}`}
          />
          <div className={`absolute inset-0 ${TIER_TINT[pkg.tier] ?? ""}`} />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/60" />
          <div className="absolute left-3 top-3 z-10">
            <span className="rounded bg-accent-gold px-2 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-black">
              {tierLabel}
            </span>
          </div>
        </div>
      ) : (
        <div className="flex items-center border-b border-accent-gold/20 bg-black/30 px-5 py-3">
          <span className="rounded bg-accent-gold px-2 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-black">
            {tierLabel}
          </span>
        </div>
      )}

      <div className="flex flex-1 flex-col p-5 text-left">
        <h3 className="font-serif text-xl text-text-primary">{pkg.name}</h3>
        <p className="mt-2 text-sm leading-relaxed text-text-secondary">{cardCopy.tagline}</p>

        {pkg.stayWindows.length > 0 && (
          <div className="mt-4">
            {isFlexibleStay && (
              <p className="text-[11px] uppercase tracking-[0.2em] text-text-secondary">
                Suggested stay (flexible)
              </p>
            )}
            <ul className="mt-1 flex flex-wrap gap-2">
              {stayWindowsShown.map((w) => {
                const isActive = w.showDate === activeWindow?.showDate;
                return (
                  <li
                    key={`${w.checkIn}-${w.checkOut}`}
                    className={`rounded-full border px-3 py-1 text-xs ${
                      isActive
                        ? "border-accent-gold bg-accent-gold/15 text-accent-gold-ink"
                        : "border-border text-text-secondary"
                    }`}
                  >
                    {formatDayMonth(w.checkIn)} – {formatDayMonth(w.checkOut)}
                    <span className="text-text-secondary/70">
                      {" "}
                      · {w.nights} nights · show {formatDayMonth(w.showDate)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <div className="mt-auto">
          <p className="mt-4 text-xs text-text-secondary">{CONCERT_TICKETS_LINE}</p>

          <div className="mt-5 border-t border-border pt-4">
            <span className="font-serif text-lg text-accent-gold-ink">{priceLabel}</span>
            {pkg.priceFrom !== null && (
              <p className="mt-1 text-xs text-text-secondary">{PRICE_CONFIRMED_LINE}</p>
            )}
          </div>

          <div className="mt-4">
            {isEnquire && (
              <>
                <EnquiryTrigger
                  className="syren-btn w-full justify-center"
                  experienceTitle={pkg.name}
                  experienceSlug={pkg.id}
                  page={page}
                  sourceTag="package_card"
                  defaultPackage={pkg.tier}
                  showDates={activeWindow ? [activeWindow.showDate] : undefined}
                  onOpen={() => {
                    track("package_cta_click", {
                      tier: pkg.tier,
                      product_line: "private",
                      event_slug: pkg.eventSlug,
                      source: page,
                    });
                    trackWaitlistOpen({ page, packageId: pkg.id });
                  }}
                  onSubmitted={() => trackWaitlistSubmit({ page, packageId: pkg.id })}
                >
                  {pkg.ctaLabel || CTA_LABEL[pkg.status]}
                </EnquiryTrigger>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsappClick({ page, packageId: pkg.id })}
                  className="mt-3 block text-center text-xs text-accent-gold-ink transition-colors hover:text-accent-gold-ink/80"
                >
                  Ask on WhatsApp →
                </a>
              </>
            )}

            {isAvailable && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  track("package_cta_click", {
                    tier: pkg.tier,
                    product_line: "private",
                    event_slug: pkg.eventSlug,
                    source: page,
                  });
                  trackWhatsappClick({ page, packageId: pkg.id });
                }}
                className="syren-btn w-full justify-center"
              >
                {pkg.ctaLabel || CTA_LABEL[pkg.status]}
              </a>
            )}

            {isEnded && (
              <div className="space-y-3">
                <p className="rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-text-secondary">
                  This event has ended.
                </p>
                <Link
                  href={landingPath}
                  className="syren-btn-secondary w-full justify-center text-center"
                >
                  See the next festival <ArrowRight size={16} className="ml-1 inline" aria-hidden />
                </Link>
              </div>
            )}

            <Link
              href={`${landingPath}#itinerary`}
              className="mt-3 block text-center text-xs text-text-secondary transition-colors hover:text-accent-gold-ink"
            >
              Read the full {tierLabel} guide →
            </Link>

            <div className="mt-4 flex justify-center">
              <PackageInclusionsDialog
                eventName={eventName}
                eventSlug={pkg.eventSlug}
                tier={pkg.tier}
                tierLabel={tierLabel}
                region={pkg.region}
                nightsLabel={nightsLabel}
                packageId={pkg.id}
                page={page}
                showDates={dialogShowDates}
              />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
