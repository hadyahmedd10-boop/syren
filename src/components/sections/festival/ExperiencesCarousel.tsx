"use client";

/**
 * The experiences carousel.
 *
 * Replaces the old plain-text "Optional add-ons" list on the package pages and
 * sits at the top of "Customise Your Experience" on the group pages and on the
 * solo guide. Cards come straight from the excursion catalogue (real titles,
 * images, durations and "from" prices — no invented ratings or review counts).
 *
 * Presentation: a horizontal, snap-scrolling card rail. Arrows on desktop,
 * swipe on mobile, fully keyboard accessible, no auto-rotation. Hovering a card
 * on desktop (or tapping it on mobile) reveals a short description plus "Add to
 * my trip" / "View tour". Added tours flow into the enquiry sheet and the
 * WhatsApp summary via the shared tour-selection store.
 */

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { track } from "@/lib/analytics";
import {
  subscribeTourSelection,
  isTourSelected,
  toggleTour,
} from "@/lib/tourSelection";
import { getExperiencesCarouselTours } from "@/data/carouselTours";
import type { Excursion } from "@/types/excursion";

type Props = {
  /** The event this carousel belongs to (analytics attribution). */
  eventSlug: string;
  /** "private" on package pages, "group" on the group pages. */
  productLine: "private" | "group";
  /** Section heading. Defaults to the package-page copy. */
  heading?: string;
  subline?: string;
  /** Anchor id so other sections can link to it. */
  id?: string;
  className?: string;
};

const DEFAULT_HEADING = "Make it more than a show.";
const DEFAULT_SUBLINE =
  "Add Egypt to your festival trip: the Pyramids, the Nile, the Red Sea. Add tours to your package and unlock special rates.";

function formatFrom(priceCents: number, currency?: string): string {
  const amount = Math.round(priceCents / 100);
  const code = (currency ?? "usd").toUpperCase();
  return `From ${code} ${amount}`;
}

function TourCard({
  tour,
  eventSlug,
  productLine,
}: {
  tour: Excursion;
  eventSlug: string;
  productLine: "private" | "group";
}) {
  const [open, setOpen] = useState(false);
  const selected = useSyncExternalStore(
    subscribeTourSelection,
    () => isTourSelected(tour.slug),
    () => false
  );

  const openCard = () => {
    setOpen((value) => {
      if (!value) track("tour_card_open", { event_slug: eventSlug, product_line: productLine, tour_slug: tour.slug });
      return !value;
    });
  };

  const onToggle = () => {
    const added = toggleTour(tour.slug);
    if (added) {
      track("tour_added", { event_slug: eventSlug, product_line: productLine, tour_slug: tour.slug });
    }
    setOpen(true);
  };

  const image = tour.image ?? tour.heroImage;

  return (
    <li
      className="group relative flex w-[272px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-border bg-surface/30 transition-shadow duration-300 hover:shadow-lg sm:w-[304px]"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        {image ? (
          <Image
            src={image}
            alt={tour.imageAlt ?? tour.title}
            fill
            sizes="(max-width: 768px) 272px, 304px"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div aria-hidden className="h-full w-full bg-royal-blue-deep/20" />
        )}
        <span className="absolute left-3 top-3 rounded-full bg-accent-gold px-3 py-1 text-[11px] font-semibold text-black shadow">
          Special package rate
        </span>
        <button
          type="button"
          onClick={openCard}
          aria-expanded={open}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-black/40 text-white backdrop-blur transition-colors hover:bg-black/60"
          aria-label={`${open ? "Hide" : "Show"} details for ${tour.title}`}
        >
          <span aria-hidden className="text-lg leading-none">
            {open ? "–" : "+"}
          </span>
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-serif text-lg leading-snug text-text-primary">{tour.title}</h3>
        <p className="mt-1 text-xs text-text-secondary">
          {tour.duration} · {tour.tourStyle}
        </p>
        <p className="mt-2 text-sm font-semibold text-accent-gold-ink">
          {formatFrom(tour.priceCents, tour.currency)}
        </p>

        <div
          className={`${
            open ? "block" : "hidden md:group-hover:block md:group-focus-within:block"
          } mt-3`}
        >
          <p className="text-sm leading-relaxed text-text-secondary">{tour.shortDescription}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggle}
              aria-pressed={selected}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm transition-colors ${
                selected
                  ? "border-accent-gold bg-accent-gold/15 text-accent-gold-ink"
                  : "border-accent-gold/60 text-accent-gold-ink hover:bg-accent-gold/10"
              }`}
            >
              {selected ? (
                <>
                  <Check size={16} aria-hidden /> Added to my trip
                </>
              ) : (
                <>
                  <Plus size={16} aria-hidden /> Add to my trip
                </>
              )}
            </button>
            <Link
              href={`/excursions/${tour.slug}`}
              className="inline-flex min-h-[40px] items-center rounded-full border border-border px-3.5 py-2 text-sm text-text-primary transition-colors hover:border-accent-gold/60"
            >
              View tour
            </Link>
          </div>
        </div>
      </div>
    </li>
  );
}

export default function ExperiencesCarousel({
  eventSlug,
  productLine,
  heading = DEFAULT_HEADING,
  subline = DEFAULT_SUBLINE,
  id = "experiences",
  className = "",
}: Props) {
  const tours = getExperiencesCarouselTours();
  const railRef = useRef<HTMLUListElement | null>(null);
  const viewedRef = useRef(false);

  useEffect(() => {
    if (viewedRef.current) return;
    const node = railRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      viewedRef.current = true;
      track("carousel_view", { event_slug: eventSlug, product_line: productLine });
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !viewedRef.current) {
            viewedRef.current = true;
            track("carousel_view", { event_slug: eventSlug, product_line: productLine });
            observer.disconnect();
          }
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [eventSlug, productLine]);

  if (tours.length === 0) return null;

  const scrollBy = (direction: 1 | -1) => {
    const node = railRef.current;
    if (!node) return;
    const amount = Math.max(280, Math.round(node.clientWidth * 0.8));
    node.scrollBy({ left: direction * amount, behavior: "smooth" });
  };

  return (
    <section id={id} className={`section border-t border-border bg-surface/20 scroll-mt-24 ${className}`}>
      <div className="container-x mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <h2 className="font-serif text-3xl md:text-4xl text-text-primary">{heading}</h2>
            <p className="mt-3 leading-relaxed text-text-secondary">{subline}</p>
          </div>
          <div className="hidden gap-2 md:flex">
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-text-primary transition-colors hover:border-accent-gold/60 hover:text-accent-gold-ink"
              aria-label="Scroll tours left"
            >
              <ChevronLeft size={20} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(1)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-text-primary transition-colors hover:border-accent-gold/60 hover:text-accent-gold-ink"
              aria-label="Scroll tours right"
            >
              <ChevronRight size={20} aria-hidden />
            </button>
          </div>
        </div>

        <ul
          ref={railRef}
          className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {tours.map((tour) => (
            <TourCard key={tour.slug} tour={tour} eventSlug={eventSlug} productLine={productLine} />
          ))}
        </ul>

        <p className="mt-2 text-sm text-text-secondary">
          Add tours to your package and unlock special rates, confirmed in writing in your quote.
        </p>
      </div>
    </section>
  );
}
