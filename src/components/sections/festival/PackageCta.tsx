"use client";

import Link from "next/link";
import { getLandingPathForEventSlug } from "@/data/festivalPackages";
import { track } from "@/lib/analytics";
import { trackWhatsappClick } from "@/lib/track";
import { waLink } from "@/config/whatsapp";

type Props = {
  eventSlug: string;
  eventTitle?: string;
  /** Where the click came from, for attribution. */
  source: string;
  label?: string;
  className?: string;
  /** Render the small secondary "Ask on WhatsApp" text link. */
  showWhatsAppLink?: boolean;
  whatsappClassName?: string;
};

/**
 * The single "Book travel package" call to action. It always links to the
 * event's package page at #packages (never opens WhatsApp) and fires the
 * `package_cta_click` event. The optional secondary WhatsApp link is the only
 * thing that opens WhatsApp.
 */
export default function PackageCta({
  eventSlug,
  eventTitle,
  source,
  label = "Book travel package",
  className = "syren-btn-primary w-full justify-center px-5 py-3.5 text-sm text-center",
  showWhatsAppLink = false,
  whatsappClassName = "text-center text-sm text-accent-gold-ink hover:underline",
}: Props) {
  const href = `${getLandingPathForEventSlug(eventSlug)}#packages`;

  return (
    <>
      <Link
        href={href}
        className={className}
        onClick={() => track("package_cta_click", { event: eventSlug, source })}
      >
        {label}
      </Link>
      {showWhatsAppLink && (
        <a
          href={waLink(
            `Hi Syren — I'd like to start planning the ${eventTitle ?? "festival"} travel package.`
          )}
          target="_blank"
          rel="noopener noreferrer"
          className={whatsappClassName}
          onClick={() => {
            track("whatsapp_click", { event: eventSlug, source });
            trackWhatsappClick({ page: source, packageId: eventSlug });
          }}
        >
          Ask on WhatsApp
        </a>
      )}
    </>
  );
}
