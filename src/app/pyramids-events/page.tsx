import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Car, Headset, Hotel } from "lucide-react";
import HeroShell from "@/components/ui/HeroShell";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import FestivalViewTracking from "@/components/analytics/FestivalViewTracking";
import Reveal from "@/components/motion/Reveal";
import EnquiryTrigger from "@/components/forms/EnquiryTrigger";
import ExperiencesCarousel from "@/components/sections/festival/ExperiencesCarousel";
import FestivalTestimonials from "@/components/sections/festival/FestivalTestimonials";
import heroPyramidsEvents from "../../../public/images/hero/pyramids-events.png";
import { getEventImage, getEventImageUrl } from "@/lib/festivalMeta";
import { events } from "@/data/events";
import { getUpcomingPyramidsEvents } from "@/lib/eventUtils";
import {
  deriveEventEndIso,
  getLandingPathForEventSlug,
  getPackagesByEventSlug,
} from "@/data/festivalPackages";
import { getPublishableDepartures } from "@/data/groupTravel";
import { buildWhatsAppUrl } from "@/config/whatsapp";
import { CONCERT_TICKETS_LINE } from "@/config/claims";
import {
  SITE_URL,
  breadcrumbJsonLd,
  eventJsonLd,
  faqJsonLd,
  type Faq,
} from "@/lib/festivalSeo";

const PATH = "/pyramids-events";
const TITLE = "Events by the Pyramids | Giza Concerts 2027 | Syren";
const DESCRIPTION =
  "Events and concerts at the Pyramids of Giza: a hotel with breakfast, private airport and concert transfers, and a written quote. Request a quote.";

/** Upcoming Pyramids events, soonest first. Past events are dropped at build time. */
const upcomingPyramidsEvents = getUpcomingPyramidsEvents(events).filter(
  (event) => !event.excludeFromPackages
);

/** The next event drives og:image and the default event context. */
const NEXT_EVENT = upcomingPyramidsEvents[0];
const OG_IMAGE = NEXT_EVENT ? getEventImageUrl(NEXT_EVENT) : heroPyramidsEvents.src;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    type: "website",
    images: [{ url: OG_IMAGE }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
};

const breadcrumbs = [
  { name: "Home", path: "/" },
  { name: "Festival Travel Egypt", path: "/festival-travel-egypt" },
  { name: "Events by the Pyramids", path: PATH },
];

const HERO_FEATURES = [
  { icon: Hotel, label: "Hotel with breakfast" },
  { icon: Car, label: "Private transfers" },
  { icon: Headset, label: "24/7 concierge" },
] as const;

const HOW_IT_WORKS = [
  "Choose your event and the show night you want.",
  "Send your dates, group size and contact — through the enquiry form or WhatsApp.",
  "We confirm the hotel, inclusions and a written quote for your dates.",
  "You approve the written summary. Nothing is charged until you do.",
];

/** The one approved wording for pricing, used wherever a price is mentioned. */
const PRICE_COPY =
  "Essentials from USD 650, Signature from USD 850. Egypt, the full experience and custom trips are quoted on request. Final price confirmed in writing before payment.";

/** The verified two-tier price line for an event, or null when none is confirmed. */
function packagePriceLine(eventSlug: string): string | null {
  const packages = getPackagesByEventSlug(eventSlug);
  const essentials = packages.find((pkg) => pkg.tier === "essentials")?.priceFrom;
  const signature = packages.find((pkg) => pkg.tier === "signature")?.priceFrom;
  if (typeof essentials === "number" && typeof signature === "number") {
    return `Essentials from USD ${essentials} · Signature from USD ${signature}`;
  }
  return null;
}

const faqs: Faq[] = [
  {
    question: "Where do I stay for a concert at the Pyramids?",
    answer:
      "Most guests stay in Giza for the shortest trip back to their hotel after the show, or in central Cairo for dining and nightlife at the cost of a longer drive on show nights. We match your hotel to the venue, your dates and your standard, and confirm specific properties in writing before you book.",
  },
  {
    question: "How do I get to and from the venue?",
    answer:
      "Every package includes a private airport transfer on arrival and departure, plus private concert transfers between your hotel and the venue on show nights. Each transfer is private to your group and confirmed in writing before you travel.",
  },
  {
    question: "How much does a Pyramids event trip cost?",
    answer: PRICE_COPY,
  },
  {
    question: "Are concert tickets included?",
    answer: CONCERT_TICKETS_LINE,
  },
  {
    question: "Can I add nights before or after the show?",
    answer:
      "Yes. Many guests add a day before or after the show for the Grand Egyptian Museum, the Sphinx and Old Cairo. Tell us your plans and we will sequence them around the show dates.",
  },
];

export default function PyramidsEventsPage() {
  const groupDepartureSlugs = new Set(
    getPublishableDepartures().map((departure) => departure.eventSlug)
  );

  const whatsappHref = buildWhatsAppUrl({
    intent: "a trip to a concert at the Pyramids of Giza",
    productLine: "private",
  });

  const eventJsonLdItems = upcomingPyramidsEvents.map((event) =>
    eventJsonLd({
      name: event.title,
      description: event.shortDescription,
      startDate: event.date,
      endDate: deriveEventEndIso(event) ?? event.date,
      path: getLandingPathForEventSlug(event.slug),
      image: getEventImageUrl(event),
      venueName: event.location,
      city: event.city,
    })
  );

  const eventItemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: eventJsonLdItems.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item,
    })),
  };

  const jsonLd = [breadcrumbJsonLd(breadcrumbs), faqJsonLd(faqs), eventItemListJsonLd];

  return (
    <main className="min-h-screen bg-background">
      <FestivalViewTracking page={PATH} />
      <HeroShell
        backgroundImage={heroPyramidsEvents}
        eyebrow="Giza Concerts"
        title="Events by the Pyramids"
        subtitle="Concerts and festivals set beside the Great Pyramids of Giza — with hotels, private transfers and a written quote arranged by Syren."
        altText="The Great Pyramids of Giza on the Giza plateau, where Syren arranges hotels, private transfers and concert travel."
        heightClassName="min-h-[55vh] md:min-h-[65vh]"
      >
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/events" className="syren-btn">
            Browse all events
          </Link>
          <Link href="/transfers" className="syren-btn-secondary">
            Private transfers
          </Link>
        </div>
      </HeroShell>

      <Breadcrumbs items={breadcrumbs} />

      {/* Intro */}
      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <p className="text-lg leading-relaxed text-text-secondary">
            Concerts beneath the Great Pyramids of Giza — an open-air venue unlike any arena.
          </p>
          <p className="mt-3 text-lg leading-relaxed text-text-secondary">
            Syren arranges your hotel with breakfast, private airport and concert transfers, and a
            written quote for your dates.
          </p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-3">
            {HERO_FEATURES.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex items-center gap-3 rounded-xl border border-border bg-surface/30 px-4 py-3"
              >
                <Icon size={20} className="shrink-0 text-accent-gold-ink" aria-hidden />
                <span className="text-sm text-text-primary">{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Upcoming Giza events */}
      <section className="section border-t border-border bg-surface/30">
        <div className="container-x mx-auto max-w-6xl">
          <h2 className="font-serif text-3xl md:text-4xl text-text-primary">
            Upcoming events at the Pyramids of Giza
          </h2>
          <p className="mt-3 max-w-3xl text-text-secondary leading-relaxed">
            Each event below has its own travel guide and packages, covering a hotel with breakfast,
            private airport and concert transfers and a WhatsApp concierge. {PRICE_COPY}
          </p>

          {upcomingPyramidsEvents.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
              {upcomingPyramidsEvents.map((event) => {
                const priceLine = packagePriceLine(event.slug);
                const hasGroupTrip = groupDepartureSlugs.has(event.slug);
                return (
                  <Reveal key={event.slug}>
                    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-background">
                      <div className="relative aspect-[16/10] overflow-hidden">
                        <Image
                          src={getEventImage(event)}
                          alt={`${event.title} — ${event.location}`}
                          fill
                          sizes="(max-width: 1024px) 100vw, 50vw"
                          className="object-cover"
                          style={{ objectPosition: "center 30%" }}
                        />
                        {hasGroupTrip && (
                          <span className="absolute left-3 top-3 rounded-full bg-accent-gold px-3 py-1 text-[11px] font-semibold text-accent-gold-ink shadow">
                            Group trip for solo &amp; couples
                          </span>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col p-6">
                        <h3 className="font-serif text-xl text-text-primary md:text-2xl">
                          {event.title}
                        </h3>
                        <p className="mt-1 text-sm text-text-secondary">
                          {event.displayDate ?? event.date}
                          {event.location ? ` · ${event.location}` : ""}
                        </p>
                        {priceLine && (
                          <p className="mt-3 text-sm font-semibold text-accent-gold-ink">
                            {priceLine}
                          </p>
                        )}

                        <div className="mt-auto flex flex-wrap gap-3 pt-5">
                          <Link
                            href={`${getLandingPathForEventSlug(event.slug)}#packages`}
                            className="syren-btn"
                          >
                            View packages
                          </Link>
                          {hasGroupTrip && (
                            <Link
                              href={`/group-travel-experience/${event.slug}`}
                              className="syren-btn-secondary"
                            >
                              Group trip
                            </Link>
                          )}
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          ) : (
            <p className="mt-6 text-text-secondary">
              New Pyramids events will be listed here as their dates are confirmed.
            </p>
          )}
        </div>
      </section>

      {/* Experiences carousel */}
      <ExperiencesCarousel
        eventSlug={NEXT_EVENT?.slug ?? "anyma-pyramids"}
        productLine="private"
      />

      {/* How it works */}
      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-3xl md:text-4xl text-text-primary">How it works</h2>
          <p className="mt-3 text-text-secondary leading-relaxed">
            The whole process runs in writing, before you commit.
          </p>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2">
            {HOW_IT_WORKS.map((step, index) => (
              <li key={step} className="flex gap-3 text-text-secondary">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-accent-gold/50 text-xs font-semibold text-accent-gold-ink">
                  {index + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Testimonials — renders nothing until real, permitted reviews exist */}
      <FestivalTestimonials eventSlug={NEXT_EVENT?.slug} productLine="private" />

      {/* FAQ */}
      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-3xl md:text-4xl text-text-primary">
            Pyramids events FAQs
          </h2>
          <div className="mt-4 border-t border-border">
            {faqs.map((faq) => (
              <details key={faq.question} className="group border-b border-border">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5">
                  <span className="font-serif text-lg text-text-primary transition-colors group-hover:text-accent-gold-ink">
                    {faq.question}
                  </span>
                  <span
                    className="shrink-0 text-xl leading-none text-text-secondary transition-transform duration-300 group-open:rotate-45 group-hover:text-accent-gold-ink"
                    aria-hidden
                  >
                    +
                  </span>
                </summary>
                <p className="pb-5 leading-relaxed text-text-secondary">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Closing enquiry form */}
      <section className="section border-t border-border bg-surface/30">
        <div className="container-x mx-auto max-w-3xl text-center">
          <h2 className="font-serif text-3xl md:text-4xl text-text-primary">
            Planning a trip to a Pyramids event?
          </h2>
          <p className="mt-4 text-text-secondary leading-relaxed">
            Tell us your event, rough dates and group size. We confirm the hotel, the inclusions and
            a written quote for your dates — nothing is charged until you approve it.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <EnquiryTrigger
              className="syren-btn w-full sm:w-auto"
              experienceTitle="Events by the Pyramids"
              experienceSlug="pyramids-events"
              page={PATH}
              sourceTag="pyramids_events_cta"
            >
              Request a quote
            </EnquiryTrigger>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="syren-btn-secondary w-full sm:w-auto"
            >
              Ask on WhatsApp
            </a>
          </div>

          <p className="mt-4 text-xs text-text-secondary">
            No payment now. We reply with availability and confirmed inclusions.
          </p>
        </div>
      </section>

      {/* Related links */}
      <section className="section bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-2xl text-text-primary">Plan your Pyramids trip</h2>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/group-travel-experience" className="syren-btn-secondary">
              Group Travel Experience
            </Link>
            <Link href="/egypt-festival-travel-guide" className="syren-btn-secondary">
              Egypt festival travel guide
            </Link>
            <Link href="/festival-travel-egypt" className="syren-btn-secondary">
              Festival Travel Egypt packages
            </Link>
            <Link href="/where-to-stay-cairo-giza-festivals" className="syren-btn-secondary">
              Where to stay in Cairo and Giza
            </Link>
            <Link href="/transfers" className="syren-btn-secondary">
              Private airport and concert transfers
            </Link>
          </div>

          {upcomingPyramidsEvents.length > 0 && (
            <>
              <h2 className="mt-10 font-serif text-2xl text-text-primary">Event guides</h2>
              <div className="mt-5 flex flex-wrap gap-3">
                {upcomingPyramidsEvents.map((event) => (
                  <Link
                    key={event.slug}
                    href={getLandingPathForEventSlug(event.slug)}
                    className="syren-btn-secondary"
                  >
                    {event.title} travel guide
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <JsonLd data={jsonLd} />
    </main>
  );
}
