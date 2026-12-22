import Image from "next/image";
import Link from "next/link";
import type { Event } from "@/data/events";
import type { BookingStatus } from "@/schemas/common";
import { formatFromPrice } from "@/schemas/common";
import { features } from "@/config/features";

const BLUR_DATA_URL = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==";

/** Booking-status badge copy. Shown only when the owner set a status in data. */
const STATUS_LABEL: Record<BookingStatus, string> = {
  open: "Booking open",
  limited: "Limited availability",
  waitlist: "Waitlist",
  ask: "Enquire",
  sold_out: "Sold out",
};

const STATUS_CLASS: Record<BookingStatus, string> = {
  open: "bg-emerald-500/90 text-black",
  limited: "bg-amber-400/90 text-black",
  waitlist: "bg-sky-400/90 text-black",
  ask: "bg-black/80 text-white border border-white/20",
  sold_out: "bg-black/80 text-white border border-white/20",
};

/**
 * The single accessible name for an event card link and its image alt:
 * "<Event name>, <Month d–d, yyyy>, <City>". No "Egypt Event" suffix, no
 * repeated title, no repeated location.
 */
function cardLabel(event: Event): string {
  return [event.title, event.displayDate ?? event.date, event.city]
    .filter(Boolean)
    .join(", ");
}

/**
 * An event LISTING card. It renders as a single link to the event detail page
 * — there is deliberately no "Book travel package" button here. All booking
 * CTAs live inside the event pages, never on a listing.
 */
export default function EventCard({ event, label }: { event: Event; label?: string }) {
  const img = typeof event.heroImage === "string" ? event.heroImage : event.heroImage.src;
  const status = event.bookingStatus;
  const name = cardLabel(event);

  const travelOptions = event.travelOptions ?? [];
  const hasPrivate = travelOptions.some((o) => o.productLine === "private");
  const hasSocial = travelOptions.some((o) => o.productLine === "social");
  const verifiedPrice = travelOptions
    .map((o) => o.fromPrice)
    .find((p) => p && p.verified && p.amount);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface/40 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-accent-gold/60 hover:shadow-[0_8px_30px_rgba(201,168,76,0.15)]">
      <Link
        href={`/events/${event.slug}`}
        aria-label={name}
        className="group block cursor-pointer"
      >
        <div className="relative w-full overflow-hidden aspect-[4/3] rounded-t-lg">
          <Image
            src={img}
            alt={name}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            loading="lazy"
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
          />
          {label && (
            <div className="absolute left-3 top-3 z-10">
              <span className="bg-accent-gold text-black text-xs font-bold uppercase px-2 py-1 rounded">
                {label}
              </span>
            </div>
          )}
          {status && (
            <div className="absolute right-3 top-3 z-10">
              <span
                className={`text-[11px] font-bold uppercase tracking-wide px-2 py-1 rounded ${STATUS_CLASS[status]}`}
              >
                {STATUS_LABEL[status]}
              </span>
            </div>
          )}
        </div>
        <div className="p-3 sm:p-4 text-left">
          {event.city && (
            <div className="text-xs uppercase tracking-[0.2em] text-text-secondary">
              {event.city}
            </div>
          )}
          <h3 className="font-serif text-lg sm:text-xl text-text-primary tracking-tight">
            <span className="line-clamp-2">{event.title}</span>
          </h3>
          <div className="mt-1 text-sm text-text-secondary">
            {event.displayDate ?? event.date}
          </div>

          {(hasPrivate || (hasSocial && features.socialEscape)) && (
            <div className="mt-3 flex flex-wrap gap-2">
              {hasPrivate && (
                <span className="rounded-full border border-border px-2.5 py-1 text-[11px] uppercase tracking-wide text-text-secondary">
                  Private packages
                </span>
              )}
              {hasSocial && features.socialEscape && (
                <span className="rounded-full border border-accent-gold/40 px-2.5 py-1 text-[11px] uppercase tracking-wide text-accent-gold-ink">
                  Social Escape available
                </span>
              )}
            </div>
          )}

          {verifiedPrice && (
            <div className="mt-2 text-sm font-medium text-accent-gold-ink">
              {formatFromPrice(verifiedPrice)}
            </div>
          )}
        </div>
      </Link>
    </article>
  );
}
