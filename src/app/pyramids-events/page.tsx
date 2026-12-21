import type { Metadata } from "next";
import Link from "next/link";
import HeroShell from "@/components/ui/HeroShell";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import FestivalViewTracking from "@/components/analytics/FestivalViewTracking";
import FestivalEnquiryCta from "@/components/sections/festival/FestivalEnquiryCta";
import { HERO_IMAGES } from "@/lib/images";
import { getFestivalImageUrl } from "@/lib/festivalMeta";
import { events } from "@/data/events";
import { getUpcomingPyramidsEvents } from "@/lib/eventUtils";
import { getLandingPathForEventSlug } from "@/data/festivalPackages";
import { CONCERT_TICKETS_LINE } from "@/config/claims";
import {
  SITE_URL,
  breadcrumbJsonLd,
  faqJsonLd,
  type Faq,
} from "@/lib/festivalSeo";

const PATH = "/pyramids-events";
const TITLE = "Events by the Pyramids | Giza Concerts 2027 | Syren";
const DESCRIPTION =
  "Events and concerts at the Pyramids of Giza: a hotel with breakfast, private airport and concert transfers, and a written quote. Request a quote.";
const OG_IMAGE = getFestivalImageUrl("anyma-pyramids");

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
    answer:
      "Price on request. Tell us your event, dates and group size and we will confirm the hotel, inclusions and a written quote before anything is charged.",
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
  const upcoming = getUpcomingPyramidsEvents(events).filter(
    (event) => !event.excludeFromPackages
  );

  const jsonLd = [breadcrumbJsonLd(breadcrumbs), faqJsonLd(faqs)];

  return (
    <main className="min-h-screen bg-background">
      <FestivalViewTracking page={PATH} />
      <HeroShell
        backgroundImage={HERO_IMAGES.pyramidsVenues.src}
        eyebrow="Giza Concerts"
        title="Events by the Pyramids"
        subtitle="Concerts and festivals set beside the Great Pyramids of Giza — with hotels, private transfers and a written quote arranged by Syren."
        altText="Events by the Pyramids of Giza — Syren Travel"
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
        <div className="container-x mx-auto max-w-4xl space-y-4">
          <p className="text-lg leading-relaxed text-text-secondary">
            A concert at the Pyramids of Giza is one of the few live-music experiences in the world
            where the setting is as powerful as the sound. The Great Pyramids have stood on the Giza
            plateau for more than 4,500 years, and when the staging, lights and sound system arrive,
            the desert becomes an open-air venue unlike any purpose-built arena. Between the monument
            and the crowd there is nothing but sand and sky, so the music carries across the plateau
            as darkness falls.
          </p>
          <p className="text-lg leading-relaxed text-text-secondary">
            Planning the trip is part of the experience. Most international guests fly into Cairo
            International Airport, then take a private transfer to a hotel in Giza or central Cairo —
            usually 45 to 90 minutes depending on traffic. Show nights run late, so the calmest trips
            pair a hotel arranged by Syren (with breakfast included) with private concert transfers
            to and from the venue, and a coordinator on WhatsApp for the whole stay. Many travellers
            add a day before or after the show to see the Grand Egyptian Museum, the Sphinx and Old
            Cairo. Hotel names, room types and prices are confirmed in writing for your dates rather
            than published unverified — tell us your event and group size and we will request a quote.
          </p>
        </div>
      </section>

      {/* Upcoming Giza events */}
      <section className="section border-t border-border bg-surface/30">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-3xl md:text-4xl text-text-primary">
            Upcoming events at the Pyramids of Giza
          </h2>
          <p className="mt-3 max-w-3xl text-text-secondary leading-relaxed">
            Each event below has its own travel guide and packages, covering a hotel with breakfast,
            private airport and concert transfers and a WhatsApp concierge. Prices are on request.
          </p>

          {upcoming.length > 0 ? (
            <ul className="mt-8 border-t border-border">
              {upcoming.map((event) => (
                <li
                  key={event.slug}
                  className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-5"
                >
                  <div>
                    <h3 className="font-serif text-lg text-text-primary">{event.title}</h3>
                    <p className="mt-1 text-sm text-text-secondary">
                      {event.displayDate ?? event.date}
                      {event.location ? ` · ${event.location}` : ""}
                    </p>
                  </div>
                  <Link
                    href={`${getLandingPathForEventSlug(event.slug)}#packages`}
                    className="syren-btn-secondary shrink-0"
                  >
                    View packages
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 text-text-secondary">
              New Pyramids events will be listed here as their dates are confirmed.
            </p>
          )}
        </div>
      </section>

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

      <FestivalEnquiryCta
        page={PATH}
        heading="Planning a trip to a Pyramids event?"
        body="Tell us your event, rough dates and group size. We will confirm available hotels and inclusions in writing, then quote you directly."
        buttonLabel="Request a quote"
        bookingTitle="Events by the Pyramids — enquiry"
        bookingSlug="pyramids-events"
        whatsappMessage="Hi Syren — I'd like help planning a trip to a concert at the Pyramids of Giza."
      />

      {/* Related links */}
      <section className="section bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-2xl text-text-primary">Plan your Pyramids trip</h2>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/festival-travel-egypt" className="syren-btn-secondary">
              Festival Travel Egypt packages
            </Link>
            <Link href="/egypt-festival-travel-guide" className="syren-btn-secondary">
              Egypt festival travel guide
            </Link>
            <Link href="/where-to-stay-cairo-giza-festivals" className="syren-btn-secondary">
              Where to stay in Cairo and Giza
            </Link>
            <Link href="/transfers" className="syren-btn-secondary">
              Private airport and concert transfers
            </Link>
          </div>

          {upcoming.length > 0 && (
            <>
              <h2 className="mt-10 font-serif text-2xl text-text-primary">Event guides</h2>
              <div className="mt-5 flex flex-wrap gap-3">
                {upcoming.map((event) => (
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
