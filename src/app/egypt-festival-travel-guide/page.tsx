import type { Metadata } from "next";
import Link from "next/link";
import HeroShell from "@/components/ui/HeroShell";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import FestivalViewTracking from "@/components/analytics/FestivalViewTracking";
import FestivalEnquiryCta from "@/components/sections/festival/FestivalEnquiryCta";
import { HERO_IMAGES } from "@/lib/images";
import {
  SITE_URL,
  articleJsonLd,
  breadcrumbJsonLd,
  faqJsonLd,
  type Faq,
} from "@/lib/festivalSeo";

const PATH = "/egypt-festival-travel-guide";
const TITLE = "Egypt Festival Travel Guide";
const DESCRIPTION =
  "How to plan a music festival trip to Egypt in 2027 — confirmed Pyramids events, where to stay, private transfers and packages arranged by Syren.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    type: "article",
    images: [{ url: HERO_IMAGES.festivalGuide.src }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [HERO_IMAGES.festivalGuide.src],
  },
};

const breadcrumbs = [
  { name: "Home", path: "/" },
  { name: "Festival Travel Egypt", path: "/festival-travel-egypt" },
  { name: "Egypt Festival Travel Guide", path: PATH },
];

const confirmedEvents = [
  {
    name: "Anyma — ÆDEN MILLENNIUM",
    dates: "19 & 26 March 2027",
    venue: "Great Pyramids of Giza",
    href: "/anyma-egypt-2027",
  },
  {
    name: "Zamna Giza — 10th Anniversary",
    dates: "21–24 May 2027",
    venue: "Great Pyramids of Giza",
    href: "/zamna-egypt-travel",
  },
  {
    name: "Starlight Festival",
    dates: "5–6 November 2027",
    venue: "Great Pyramids of Giza",
    href: "/starlight-festival-egypt",
  },
];

const faqs: Faq[] = [
  {
    question: "What is the best time of year for an Egypt festival trip?",
    answer:
      "Festival season at the Pyramids runs from spring to late autumn, when Cairo and Giza are comfortable after dark. Spring events in March and May are warm in the day and cool in the evening, while November is one of the most pleasant months to combine a festival with sightseeing.",
  },
  {
    question: "Do Syren packages include festival tickets?",
    answer:
      "No. Tickets are arranged by Syren but priced separately, and the tier available depends on the time of booking. Your package covers the hotel arranged by Syren, private airport and venue transfers and a WhatsApp concierge.",
  },
  {
    question: "How do I get from Cairo Airport to the Pyramids?",
    answer:
      "Fly into Cairo International Airport (CAI). A private transfer to Giza takes roughly 45 to 90 minutes depending on traffic. We arrange private airport pickups and hotel-to-venue transfers for every festival guest.",
  },
  {
    question: "Can I combine a festival with the rest of Egypt?",
    answer:
      "Yes. Many guests add Cairo and the Grand Egyptian Museum around the event, then continue to a Nile cruise between Aswan and Luxor or a few nights on the Red Sea. We sequence the trip so nothing clashes with the show nights.",
  },
  {
    question: "Is Egypt safe for international festival travellers?",
    answer:
      "Egypt hosts large international events at the Pyramids with managed entry and visible security. Use licensed transport, follow the organiser's instructions and keep to official routes. Our Egypt safety guide covers the practical detail.",
  },
];

export default function EgyptFestivalTravelGuidePage() {
  const jsonLd = [
    breadcrumbJsonLd(breadcrumbs),
    articleJsonLd({
      headline: TITLE,
      description: DESCRIPTION,
      path: PATH,
      image: HERO_IMAGES.festivalGuide.src,
    }),
    faqJsonLd(faqs),
  ];

  return (
    <main className="min-h-screen bg-background">
      <FestivalViewTracking page={PATH} />
      <HeroShell
        backgroundImage={HERO_IMAGES.festivalGuide.src}
        eyebrow="Travel Guide"
        title="Egypt Festival Travel Guide"
        subtitle="Everything that sits around the show — where to stay, how to move, and how to build a festival trip worth the flight."
        altText="Egypt Festival Travel Guide — Syren Travel"
        heightClassName="min-h-[55vh] md:min-h-[65vh]"
      >
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/festival-travel-egypt" className="syren-btn">
            Explore Travel Packages
          </Link>
          <Link href="/events" className="syren-btn-secondary">
            Browse all events
          </Link>
        </div>
      </HeroShell>

      <Breadcrumbs items={breadcrumbs} />

      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <p className="text-lg leading-relaxed text-text-secondary">
            Egypt has become one of the world&apos;s most cinematic settings for electronic music, with
            the Great Pyramids of Giza as a backdrop. This guide explains how a festival trip to Egypt
            comes together: what is confirmed, where to base yourself, how transfers work and how to
            pair the show with the rest of the country. Syren is the local travel coordinator — we
            arrange the hotel, the private transfers and the concierge support around your event.
          </p>
        </div>
      </section>

      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-5xl">
          <h2 className="font-serif text-3xl text-text-primary">Confirmed festivals at the Pyramids</h2>
          <p className="mt-3 max-w-3xl text-text-secondary leading-relaxed">
            We only list events once they are officially announced. These are the confirmed editions
            with travel packages, each on its own guide.
          </p>
          <ul className="mt-8 grid gap-6 md:grid-cols-3">
            {confirmedEvents.map((event) => (
              <li
                key={event.name}
                className="flex flex-col rounded-2xl border border-accent-gold/30 bg-surface/30 p-6"
              >
                <h3 className="font-serif text-xl text-text-primary">{event.name}</h3>
                <p className="mt-2 text-sm text-accent-gold-ink">{event.dates}</p>
                <p className="text-sm text-text-secondary">{event.venue}</p>
                <Link href={event.href} className="syren-btn-secondary mt-4 justify-center">
                  Read the travel guide
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section border-t border-border bg-surface/30">
        <div className="container-x mx-auto max-w-4xl space-y-8">
          <div>
            <h2 className="font-serif text-3xl text-text-primary">How a festival trip comes together</h2>
            <p className="mt-3 leading-relaxed text-text-secondary">
              A festival weekend is really three logistics problems: where you sleep, how you reach
              the venue, and what you do with the daylight hours. Syren handles all three, so you only
              book the flight.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-border bg-background p-6">
              <h3 className="font-serif text-lg text-text-primary">Where to stay</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                Giza keeps you closest to the venue and the Pyramids. Central Cairo suits travellers
                who want dining and nightlife, with a longer drive on show nights.
              </p>
              <Link
                href="/where-to-stay-cairo-giza-festivals"
                className="mt-3 inline-block text-sm text-accent-gold-ink underline underline-offset-2"
              >
                Where to stay guide
              </Link>
            </div>
            <div className="rounded-2xl border border-border bg-background p-6">
              <h3 className="font-serif text-lg text-text-primary">How to move</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                Private airport transfers on arrival and departure, plus private hotel-to-venue
                transfers on event nights. Every transfer is private to your group.
              </p>
              <Link
                href="/transfers"
                className="mt-3 inline-block text-sm text-accent-gold-ink underline underline-offset-2"
              >
                Private transfers
              </Link>
            </div>
            <div className="rounded-2xl border border-border bg-background p-6">
              <h3 className="font-serif text-lg text-text-primary">Daytimes</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                The Grand Egyptian Museum, Saqqara and Old Cairo are close by. Optional experiences
                can be added to any package and quoted with it.
              </p>
              <Link
                href="/experiences"
                className="mt-3 inline-block text-sm text-accent-gold-ink underline underline-offset-2"
              >
                Explore experiences
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-accent-gold/40 bg-accent-gold/5 p-6">
            <h2 className="font-serif text-2xl text-text-primary">Where the festival fits in a longer trip</h2>
            <p className="mt-3 leading-relaxed text-text-secondary">
              If you are travelling from the US, the UK or across Europe, a festival is rarely the
              only reason to fly. Build the event into a wider Egypt itinerary: Cairo and Giza around
              the show, then a Nile cruise between Aswan and Luxor, or a few nights on the Red Sea.
              Our team sequences it so the trip flows and nothing clashes with the show nights.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/nile-cruises" className="syren-btn-secondary">
                Nile cruises
              </Link>
              <Link href="/experiences" className="syren-btn-secondary">
                Experiences
              </Link>
              <Link href="/planning-egypt-festival-trip-from-abroad" className="syren-btn-secondary">
                Planning from abroad
              </Link>
            </div>
          </div>

          <div>
            <h2 className="font-serif text-2xl text-text-primary">Practical notes before you book</h2>
            <ul className="mt-4 space-y-3 text-text-secondary">
              <li className="flex gap-3">
                <span className="text-accent-gold-ink" aria-hidden>
                  •
                </span>
                <span>
                  Trip length: our Pyramids packages run across the show nights with arrival a little
                  before and a day to recover after, so you are never rushing to the airport.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="text-accent-gold-ink" aria-hidden>
                  •
                </span>
                <span>
                  Tickets sit outside the package price and are arranged separately — the tier
                  available depends on when you book.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="text-accent-gold-ink" aria-hidden>
                  •
                </span>
                <span>
                  Hotel names and prices are confirmed in writing for your dates rather than published
                  unverified.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-3xl text-text-primary">Festival travel FAQs</h2>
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
        heading="Plan your Egypt festival trip"
        body="Tell us which festival you are considering and how you want to travel. We will confirm available hotels and inclusions in writing, then quote you directly."
        buttonLabel="Plan My Trip"
        bookingTitle="Egypt festival travel"
        bookingSlug="festival-travel-egypt"
        whatsappMessage="Hi Syren — I'd like help planning a festival trip to Egypt."
      />

      <section className="section bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-2xl text-text-primary">Keep reading</h2>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/music-festivals-pyramids-giza" className="syren-btn-secondary">
              Festivals at the Pyramids
            </Link>
            <Link href="/planning-egypt-festival-trip-from-abroad" className="syren-btn-secondary">
              Planning from abroad
            </Link>
            <Link href="/is-egypt-safe" className="syren-btn-secondary">
              Is Egypt safe?
            </Link>
            <Link href="/best-time-to-visit-egypt" className="syren-btn-secondary">
              Best time to visit Egypt
            </Link>
          </div>
        </div>
      </section>

      <JsonLd data={jsonLd} />
    </main>
  );
}
