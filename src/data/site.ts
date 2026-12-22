/**
 * Central site configuration.
 *
 * One place for brand, contact, legal entity fields, social links and analytics
 * IDs. The WhatsApp number lives in `src/config/whatsapp.ts` (single source);
 * this file re-exports it for convenience rather than repeating it.
 *
 * Fields marked `null` are not yet supplied by the owner and must be hidden /
 * shown as an honest state until they are (see `docs/HANDOVER.md`).
 */

import { WHATSAPP_DISPLAY, WHATSAPP_LINK, WHATSAPP_NUMBER } from "@/config/whatsapp";
import { SOCIAL_LINKS } from "@/config/social";

export const siteConfig = {
  brand: {
    name: "Syren",
    legalName: "Syren Travel",
    url: "https://www.syrentravel.com",
    tagline: "Curated Egypt travel — festivals, private journeys and concierge support.",
  },

  contact: {
    email: "info@syrentravel.com",
    whatsappNumber: WHATSAPP_NUMBER,
    whatsappDisplay: WHATSAPP_DISPLAY,
    whatsappLink: WHATSAPP_LINK,
    /** Not yet supplied by the owner. Hidden until confirmed. */
    phoneDisplay: null as string | null,
    /** Not yet supplied by the owner. Hidden until confirmed. */
    registeredAddress: null as string | null,
  },

  legal: {
    /** Not yet supplied. Required for the footer/legal pages. */
    companyRegistration: null as string | null,
    /** Not yet supplied. Required for the footer/legal pages. */
    vatNumber: null as string | null,
  },

  social: SOCIAL_LINKS,

  /**
   * Analytics IDs. Overridable by environment variable; the defaults are the
   * IDs already live on the site. `src/lib/analytics.ts` reads these so the IDs
   * exist in exactly one place.
   */
  analytics: {
    gaMeasurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "G-119ZX0583F",
    clarityProjectId: process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID ?? "vt8xkvfec3",
  },
} as const;

export type SiteConfig = typeof siteConfig;
