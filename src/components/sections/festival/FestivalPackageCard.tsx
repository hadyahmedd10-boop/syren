"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import type { FestivalPackage, PackageStatus } from "@/data/festivalPackages";
import {
  FULL_EXPERIENCE,
  TIER_TEMPLATES,
  formatPackagePrice,
  getInspirationExperiences,
  getLandingPathForPackage,
} from "@/data/festivalPackages";
import { CONCERT_TICKETS_LINE } from "@/config/claims";
import { getFestivalTierImage } from "@/lib/festivalMeta";
import { waLink } from "@/config/whatsapp";
import EnquiryTrigger from "@/components/forms/EnquiryTrigger";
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

type Props = {
  pkg: FestivalPackage;
  /** Page the card is rendered on, used for GA4 attribution. */
  page: string;
  className?: string;
};

export default function FestivalPackageCard({ pkg, page, className = "" }: Props) {
  const image = getFestivalTierImage(pkg.eventSlug, pkg.tier);
  const landingPath = getLandingPathForPackage(pkg);
  const priceLabel = formatPackagePrice(pkg);
  const isEnquire = pkg.status === "enquire" || pkg.status === "sold-out";
  const isAvailable = pkg.status === "available";
  const isEnded = pkg.status === "ended";
  const cardCopy = TIER_TEMPLATES[pkg.tier];
  const tierLabel = cardCopy.label;
  const showDates = Array.from(new Set(pkg.stayWindows.map((w) => w.showDate)));

  const whatsappMessage = `Hi Syren — I'd like to start planning the ${pkg.name} festival travel package.`;
  const waHref = waLink(whatsappMessage);
  const isFlexibleStay = pkg.stayWindows.some((w) => w.flexible);

  useEffect(() => {
    trackFestivalPackageView({ page, packageId: pkg.id, status: pkg.status });
  }, [page, pkg.id, pkg.status]);

  // The Full Experience is a bespoke, multi-destination journey with no fixed
  // nights. It gets its own layout (tagline, chips, steps, inspiration links).
  if (pkg.tier === "full") {
    const journeys = getInspirationExperiences(3);
    return (
      <article
        className={`syren-card syren-card-hover flex h-full flex-col overflow-hidden ${className}`}
      >
        {image ? (
          <div className="relative w-full overflow-hidden rounded-t-lg aspect-[16/9]">
            <Image
              src={image}
              alt={`${pkg.name} — festival travel package`}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/60" />
            <div className="absolute left-3 top-3 z-10">
              <span className="bg-accent-gold text-black text-[10px] font-bold uppercase tracking-[0.15em] px-2 py-1 rounded">
                {tierLabel}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-center border-b border-accent-gold/20 bg-black/30 px-5 py-3">
            <span className="bg-accent-gold text-black text-[10px] font-bold uppercase tracking-[0.15em] px-2 py-1 rounded">
              {tierLabel}
            </span>
          </div>
        )}

        <div className="flex flex-1 flex-col p-5 text-left">
          <h3 className="font-serif text-xl text-text-primary">{pkg.name}</h3>
          <p className="mt-2 font-serif text-lg italic text-accent-gold-ink">
            {FULL_EXPERIENCE.tagline}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-text-secondary">
            {FULL_EXPERIENCE.body}
          </p>

          <ul className="mt-4 flex flex-wrap gap-2">
            {FULL_EXPERIENCE.chips.map((chip) => (
              <li
                key={chip}
                className="rounded-full border border-accent-gold/40 bg-accent-gold/5 px-3 py-1 text-xs text-accent-gold-ink"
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

          <div className="mt-5 border-t border-border pt-4">
            <span className="font-serif text-xl text-accent-gold-ink">{priceLabel}</span>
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
        <div className="relative w-full overflow-hidden rounded-t-lg aspect-[16/9]">
          <Image
            src={image}
            alt={`${pkg.name} — festival travel package`}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/60" />
          <div className="absolute left-3 top-3 z-10">
            <span className="bg-accent-gold text-black text-[10px] font-bold uppercase tracking-[0.15em] px-2 py-1 rounded">
              {tierLabel}
            </span>
          </div>
        </div>
      ) : (
        <div className="flex items-center border-b border-accent-gold/20 bg-black/30 px-5 py-3">
          <span className="bg-accent-gold text-black text-[10px] font-bold uppercase tracking-[0.15em] px-2 py-1 rounded">
            {tierLabel}
          </span>
        </div>
      )}

      <div className="flex flex-1 flex-col p-5 text-left">
        <h3 className="font-serif text-xl text-text-primary">{pkg.name}</h3>
        <p className="mt-2 text-sm leading-relaxed text-text-secondary">{cardCopy.tagline}</p>

        {cardCopy.points.length > 0 && (
          <ul className="mt-4 space-y-2 text-sm text-text-secondary">
            {cardCopy.points.map((point) => (
              <li key={point} className="flex gap-2">
                <Check size={16} className="mt-0.5 shrink-0 text-accent-gold-ink" aria-hidden />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        )}

        {pkg.stayWindows.length > 0 ? (
          <div className="mt-4">
            {isFlexibleStay && (
              <p className="text-[11px] uppercase tracking-[0.2em] text-text-secondary">
                Suggested stay (flexible)
              </p>
            )}
            <ul className="mt-1 space-y-1 text-sm text-text-secondary">
              {pkg.stayWindows.map((w) => (
                <li key={`${w.checkIn}-${w.checkOut}`}>
                  {formatDayMonth(w.checkIn)} – {formatDayMonth(w.checkOut)}
                  <span className="text-text-secondary/70">
                    {" "}
                    · {w.nights} nights · show {formatDayMonth(w.showDate)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="mt-4 text-sm text-text-secondary">
            Stay dates to be confirmed with the festival announcement.
          </p>
        )}

        <div className="mt-auto">
          <p className="mt-4 text-xs text-text-secondary">{CONCERT_TICKETS_LINE}</p>

          <div className="mt-5 flex items-baseline justify-between border-t border-border pt-4">
            {pkg.priceFrom !== null && (
              <span className="font-sans text-sm text-text-secondary">From</span>
            )}
            <span className={`font-serif text-xl text-accent-gold-ink ${pkg.priceFrom === null ? "ml-auto" : ""}`}>
              {priceLabel}
            </span>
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
                  showDates={showDates.length > 1 ? showDates : undefined}
                  onOpen={() => trackWaitlistOpen({ page, packageId: pkg.id })}
                  onSubmitted={() => trackWaitlistSubmit({ page, packageId: pkg.id })}
                >
                  {pkg.ctaLabel || CTA_LABEL[pkg.status]}
                </EnquiryTrigger>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsappClick({ page, packageId: pkg.id })}
                  className="mt-3 block text-center text-xs text-accent-gold-ink hover:text-accent-gold-ink/80 transition-colors"
                >
                  Or ask on WhatsApp →
                </a>
              </>
            )}

            {isAvailable && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsappClick({ page, packageId: pkg.id })}
                className="syren-btn w-full justify-center"
              >
                {pkg.ctaLabel || CTA_LABEL[pkg.status]}
              </a>
            )}

            {isEnded && (
              <div className="space-y-3">
                <p className="rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-text-secondary">
                  This edition has ended.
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
              className="mt-3 block text-center text-xs text-text-secondary hover:text-accent-gold-ink transition-colors"
            >
              Read the full {tierLabel} guide →
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
