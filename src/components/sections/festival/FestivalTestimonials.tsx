"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { TRUSTPILOT_PROFILE_URL, pickReviews, type FestivalReview } from "@/data/reviews";
import { track } from "@/lib/analytics";

type Props = {
  /** Prefer reviews tagged to this event slug. */
  eventSlug?: string;
  /** Shown in analytics only. */
  eventName?: string;
  /** "private" for a package page, "group" for a Group Travel Experience departure. */
  productLine?: "private" | "group";
  heading?: string;
  id?: string;
  className?: string;
};

const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "2026-03" → "March 2026". Returns null when no real date is supplied. */
function monthLabel(iso?: string): string | null {
  if (!iso) return null;
  const [y, m] = iso.split("-").map(Number);
  if (!y || !m || m < 1 || m > 12) return null;
  return `${MONTHS_LONG[m - 1]} ${y}`;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function ReviewCard({ review }: { review: FestivalReview }) {
  const month = monthLabel(review.date);
  const meta = [review.tripType, month].filter(Boolean).join(" · ");
  const showPhoto = review.permission && review.photo;

  return (
    <blockquote className="flex h-full flex-col rounded-2xl border border-accent-gold/20 bg-surface/30 p-6 backdrop-blur-sm">
      <span aria-hidden className="font-serif text-5xl leading-none text-accent-gold-ink">
        &ldquo;
      </span>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-text-secondary">{review.quote}</p>

      <footer className="mt-5 flex items-center gap-3 border-t border-border/40 pt-4">
        {showPhoto ? (
          <Image
            src={review.photo as string}
            alt={review.firstName}
            width={40}
            height={40}
            className="h-10 w-10 rounded-full object-cover"
          />
        ) : (
          <span
            aria-hidden
            className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-gold/20 font-serif text-sm font-bold text-accent-gold-ink"
          >
            {initials(review.firstName)}
          </span>
        )}
        <div className="min-w-0">
          <div className="text-sm font-medium text-text-primary">
            {review.firstName}
            {review.country ? <span className="text-text-secondary">, {review.country}</span> : null}
          </div>
          {meta && <div className="text-xs text-text-secondary">{meta}</div>}
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center rounded-full border border-accent-gold/40 bg-accent-gold/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-accent-gold-ink">
              {review.source}
            </span>
            {review.sourceUrl && (
              <Link
                href={review.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-accent-gold-ink hover:underline"
              >
                Read on Trustpilot &rarr;
              </Link>
            )}
          </div>
        </div>
      </footer>
    </blockquote>
  );
}

/**
 * Real traveller reviews for a festival package page or a Group Travel Experience
 * departure (§3). Fed by `src/data/reviews.ts` — real, verbatim, permitted
 * reviews only. No rating, count, name or photo is ever invented; a photo shows
 * only with permission, otherwise a neutral monogram. No auto-rotation and fully
 * keyboard accessible. Renders nothing when there are no real reviews to show.
 */
export default function FestivalTestimonials({
  eventSlug,
  eventName,
  productLine = "private",
  heading = "What travellers say",
  id = "testimonials",
  className = "",
}: Props) {
  const items = pickReviews(eventSlug, 3);
  const ref = useRef<HTMLElement | null>(null);
  const fired = useRef(false);

  useEffect(() => {
    if (fired.current || items.length === 0) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !fired.current) {
            fired.current = true;
            track("testimonial_viewed", {
              event_slug: eventSlug,
              event: eventName,
              product_line: productLine,
              count: items.length,
            });
            observer.disconnect();
          }
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [items.length, eventSlug, eventName, productLine]);

  if (items.length === 0) return null;

  // Honest fallback: the event itself has no qualifying review, so we show the
  // best real reviews we have, labelled for what they are, and invite the
  // traveller to add theirs.
  const hasSameEvent = eventSlug ? items.some((r) => r.eventSlug === eventSlug) : false;

  return (
    <section
      id={id}
      ref={ref}
      className={`section border-t border-border bg-surface/20 scroll-mt-24 ${className}`}
    >
      <div className="container-x mx-auto max-w-6xl">
        <h2 className="font-serif text-3xl text-text-primary md:text-4xl">{heading}</h2>
        <p className="mt-3 max-w-3xl text-text-secondary leading-relaxed">
          Real reviews from travellers we have looked after. We publish them here and on Trustpilot
          exactly as they were written.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {items.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>

        {!hasSameEvent && (
          <p className="mt-6 text-sm text-text-secondary">
            Travelled with Syren?{" "}
            <Link
              href={TRUSTPILOT_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent-gold-ink underline underline-offset-2"
            >
              Tell us about your trip
            </Link>
            .
          </p>
        )}
      </div>
    </section>
  );
}
