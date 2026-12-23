/**
 * Shared SEO helpers for the festival travel pages.
 * Every JSON-LD block must describe only what is visible on the page.
 */

export const SITE_URL = "https://www.syrentravel.com";

/** Default date the festival content set was last reviewed. Static so builds are deterministic. */
export const LAST_REVIEWED_ISO = "2026-12-17";
export const LAST_REVIEWED_LABEL = "17 December 2026";

const MONTHS_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** Format an ISO date as an English long date, e.g. "2026-12-17" → "17 December 2026". */
export function formatLastReviewed(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${MONTHS_LONG[m - 1]} ${y}`;
}

export const GIZA_VENUE = {
  name: "Great Pyramids of Giza",
  locality: "Giza",
} as const;

export type Faq = {
  question: string;
  answer: string;
  /** Optional in-page link rendered after the answer. */
  link?: { href: string; label: string };
};

export function faqJsonLd(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Syren Travel",
    url: SITE_URL,
    logo: `${SITE_URL}/favicon.png`,
    email: "Syrentravel@outlook.com",
    sameAs: [
      "https://www.instagram.com/syrentravel",
      "https://www.linkedin.com/company/syren-travel",
    ],
  };
}

/**
 * TravelAgency schema for the site footer. The agency is the local travel
 * coordinator for these events — never the festival organiser — so the markup
 * describes the service and the markets it serves, not the events themselves.
 */
export function travelAgencyJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: "Syren Travel",
    url: SITE_URL,
    logo: `${SITE_URL}/syren-logo.svg.png`,
    description:
      "Syren is an Egypt-based travel operator specialising in festival travel — hotels, private transfers and concierge support around music events at the Pyramids of Giza, Cairo and the Red Sea.",
    email: "Syrentravel@outlook.com",
    areaServed: [
      { "@type": "Country", name: "United States" },
      { "@type": "Country", name: "United Kingdom" },
      { "@type": "Country", name: "Germany" },
      { "@type": "Country", name: "Netherlands" },
      { "@type": "Country", name: "France" },
      { "@type": "Country", name: "Italy" },
      { "@type": "Country", name: "Spain" },
      { "@type": "Country", name: "Switzerland" },
      { "@type": "Country", name: "United Arab Emirates" },
      { "@type": "Country", name: "Saudi Arabia" },
    ],
    serviceType: "Festival travel packages in Egypt",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Cairo",
      addressCountry: "EG",
    },
    sameAs: [
      "https://www.instagram.com/syrentravel",
      "https://www.linkedin.com/company/syren-travel",
    ],
  };
}

export type ArticleJsonLdInput = {
  headline: string;
  description: string;
  path: string;
  image: string;
  dateModifiedIso?: string;
};

/**
 * Article schema for the editorial guide pages. The publisher is Syren Travel;
 * the headline and description must mirror the visible H1 and intro.
 */
export function articleJsonLd(input: ArticleJsonLdInput) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.headline,
    description: input.description,
    image: input.image.startsWith("http") ? input.image : `${SITE_URL}${input.image}`,
    mainEntityOfPage: `${SITE_URL}${input.path}`,
    author: { "@type": "Organization", name: "Syren Travel", url: SITE_URL },
    publisher: {
      "@type": "Organization",
      name: "Syren Travel",
      logo: { "@type": "ImageObject", url: `${SITE_URL}/favicon.png` },
    },
    dateModified: input.dateModifiedIso ?? LAST_REVIEWED_ISO,
  };
}

type EventJsonLdInput = {
  name: string;
  description: string;
  startDate: string;
  endDate?: string;
  path: string;
  image: string;
  venueName?: string;
  city?: string;
  /** Only pass when the organiser is publicly confirmed. Omitted otherwise. */
  organizer?: { name: string; url?: string };
  /** Offers are emitted only when both a real price and the official ticket URL exist. */
  offer?: { ticketUrl: string; price: number; currency: string };
};

export function eventJsonLd(input: EventJsonLdInput) {
  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: input.name,
    description: input.description,
    startDate: input.startDate,
    endDate: input.endDate ?? input.startDate,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    image: input.image.startsWith("http") ? input.image : `${SITE_URL}${input.image}`,
    url: `${SITE_URL}${input.path}`,
    location: {
      "@type": "Place",
      name: input.venueName ?? GIZA_VENUE.name,
      address: {
        "@type": "PostalAddress",
        addressLocality: input.city ?? GIZA_VENUE.locality,
        addressCountry: "EG",
      },
    },
  };

  if (input.organizer) {
    jsonLd.organizer = {
      "@type": "Organization",
      name: input.organizer.name,
      ...(input.organizer.url ? { url: input.organizer.url } : {}),
    };
  }

  if (input.offer && input.offer.price > 0) {
    jsonLd.offers = {
      "@type": "Offer",
      url: input.offer.ticketUrl,
      price: String(input.offer.price),
      priceCurrency: input.offer.currency,
      availability: "https://schema.org/InStock",
    };
  }

  return jsonLd;
}

export type ProductJsonLdInput = {
  name: string;
  description: string;
  path: string;
  image: string;
  /** The lowest verified tier price. Offers are emitted only for a real price. */
  lowPrice: number;
  /** The highest verified tier price, when more than one tier is published. */
  highPrice?: number;
  currency: string;
  /** Number of published tiers, for the AggregateOffer. */
  offerCount: number;
};

/**
 * Product schema with an AggregateOffer, used on the package pages.
 *
 * Emitted only for owner-verified prices (§5.3): a page whose tiers all read
 * "Price on request" passes no `lowPrice` and must not call this helper. The
 * numbers mirror the "Starting from USD …" figures rendered on the page.
 */
export function productJsonLd(input: ProductJsonLdInput) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: input.name,
    description: input.description,
    image: input.image.startsWith("http") ? input.image : `${SITE_URL}${input.image}`,
    url: `${SITE_URL}${input.path}`,
    brand: { "@type": "Brand", name: "Syren Travel" },
    offers: {
      "@type": "AggregateOffer",
      url: `${SITE_URL}${input.path}`,
      priceCurrency: input.currency,
      lowPrice: String(input.lowPrice),
      ...(input.highPrice && input.highPrice !== input.lowPrice
        ? { highPrice: String(input.highPrice) }
        : {}),
      offerCount: input.offerCount,
      availability: "https://schema.org/InStock",
    },
  };
}
