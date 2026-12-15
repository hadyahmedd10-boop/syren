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

const PATH = "/planning-egypt-festival-trip-from-abroad";
const TITLE = "Plan Your Egypt Festival Trip from Abroad";
const DESCRIPTION =
  "A practical pre-trip guide for international festival travellers to Egypt: flights, arrival, money, connectivity and how booking with Syren works.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    type: "article",
    images: [{ url: HERO_IMAGES.planFromAbroad.src }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [HERO_IMAGES.planFromAbroad.src],
  },
};

const breadcrumbs = [
  { name: "Home", path: "/" },
  { name: "Festival Travel Egypt", path: "/festival-travel-egypt" },
  { name: "Plan Your Egypt Festival Trip from Abroad", path: PATH },
];

const faqs: Faq[] = [
  {
    question: "Do I need a visa to visit Egypt for a festival?",
    answer:
      "Visa requirements depend on your nationality and change over time, so always check the official Egyptian government portal or your nearest Egyptian embassy before you travel. We can point you to the right official source when you enquire.",
  },
  {
    question: "What currency is used, and should I bring cash?",
    answer:
      "Egypt uses the Egyptian pound. Cards are widely accepted at hotels and larger venues, but carrying some cash is useful for smaller purchases and tips. ATMs are common in Cairo and Giza.",
  },
  {
    question: "Is English widely spoken?",
    answer:
      "English is widely used in tourism and hospitality across Cairo and Giza. Your Syren concierge and drivers communicate in English on WhatsApp throughout your trip.",
  },
  {
    question: "How do I stay connected while I am there?",
    answer:
      "Most travellers use a local SIM or an eSIM for data, or their home plan's roaming. Your concierge stays reachable on WhatsApp from arrival to departure regardless of which you choose.",
  },
  {
    question: "How does booking from abroad work?",
    answer:
      "You enquire with your event, dates and group size. We confirm the hotel, inclusions and a written quote, then you approve it. Nothing is charged until you accept the written summary, and every step happens over WhatsApp and email.",
  },
];

export default function PlanningEgyptFestivalTripFromAbroadPage() {
  const jsonLd = [
    breadcrumbJsonLd(breadcrumbs),
    articleJsonLd({
      headline: TITLE,
      description: DESCRIPTION,
      path: PATH,
      image: HERO_IMAGES.planFromAbroad.src,
    }),
    faqJsonLd(faqs),
  ];

  return (
    <main className="min-h-screen bg-background">
      <FestivalViewTracking page={PATH} />
      <HeroShell
        backgroundImage={HERO_IMAGES.planFromAbroad.src}
        eyebrow="Travel Guide"
        title="Plan Your Egypt Festival Trip from Abroad"
        subtitle="Flights, arrival, money and connectivity — the practical side of a festival trip, handled before you land."
        altText="Planning an Egypt festival trip from abroad — Syren Travel"
        heightClassName="min-h-[55vh] md:min-h-[65vh]"
      >
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/festival-travel-egypt" className="syren-btn">
            Explore Travel Packages
          </Link>
          <Link href="/is-egypt-safe" className="syren-btn-secondary">
            Is Egypt safe?
          </Link>
        </div>
      </HeroShell>

      <Breadcrumbs items={breadcrumbs} />

      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <p className="text-lg leading-relaxed text-text-secondary">
            Booking a festival trip to Egypt from overseas can feel like a lot of moving parts. This
            guide covers what international travellers usually arrange before flying — flights,
            arrival, money and connectivity — and how Syren removes most of it by handling the ground
            logistics for you, whether you call it a vacation or a holiday.
          </p>
        </div>
      </section>

      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl space-y-8">
          <div>
            <h2 className="font-serif text-3xl text-text-primary">Before you fly</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-border bg-surface/30 p-6">
                <h3 className="font-serif text-lg text-text-primary">Flights</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                  Cairo International Airport (CAI) is the gateway for Giza and Cairo events. Plan to
                  arrive a little ahead of the first show night so travel delays never cost you the
                  opening set — our packages are built with a buffer day.
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-surface/30 p-6">
                <h3 className="font-serif text-lg text-text-primary">Entry requirements</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                  Visa and entry rules depend on your nationality and are set by the Egyptian
                  authorities. Always confirm the current requirements on the official Egyptian
                  government portal or with your nearest Egyptian embassy before booking flights.
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-surface/30 p-6">
                <h3 className="font-serif text-lg text-text-primary">Money</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                  Egypt uses the Egyptian pound. Cards are widely accepted at hotels and larger
                  venues, while cash is handy for smaller purchases and tips. ATMs are common in Cairo
                  and Giza.
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-surface/30 p-6">
                <h3 className="font-serif text-lg text-text-primary">Connectivity</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                  A local SIM or eSIM is the usual choice for data; English is widely spoken in
                  tourism. Either way, your Syren concierge stays reachable on WhatsApp for the whole
                  trip.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-accent-gold/40 bg-accent-gold/5 p-6">
            <h2 className="font-serif text-2xl text-text-primary">How booking works, step by step</h2>
            <ol className="mt-5 space-y-3">
              {[
                "Send us your event, rough dates and group size through the enquiry form or WhatsApp.",
                "We confirm the available hotel, room types and inclusions in writing for your dates.",
                "You approve the written summary — nothing is charged before you do.",
                "We send your confirmations, airport pickup details and a plan for your stay.",
                "Your concierge stays reachable on WhatsApp from arrival to departure.",
              ].map((step, index) => (
                <li key={step} className="flex gap-3 text-text-secondary">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-accent-gold/50 text-xs font-semibold text-accent-gold-ink">
                    {index + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div>
            <h2 className="font-serif text-2xl text-text-primary">What Syren handles, and what we leave to you</h2>
            <div className="mt-5 grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-border bg-surface/30 p-6">
                <h3 className="font-serif text-lg text-text-primary">We arrange</h3>
                <ul className="mt-3 space-y-2 text-sm text-text-secondary">
                  <li>• Your hotel, matched to the venue, dates and standard</li>
                  <li>• Private airport transfers with meet and greet</li>
                  <li>• Private hotel-to-venue transfers on event nights</li>
                  <li>• Optional tours and experiences, quoted with the package</li>
                  <li>• A WhatsApp concierge for the whole trip</li>
                </ul>
              </div>
              <div className="rounded-2xl border border-border bg-surface/30 p-6">
                <h3 className="font-serif text-lg text-text-primary">We arrange separately</h3>
                <ul className="mt-3 space-y-2 text-sm text-text-secondary">
                  <li>• Festival tickets, priced by availability</li>
                  <li>• International flights, which you book directly</li>
                  <li>• Travel insurance and any entry paperwork</li>
                  <li>• Extensions before or after — ask us for a quote</li>
                </ul>
                <Link
                  href="/festival-travel-egypt"
                  className="mt-4 inline-block text-sm text-accent-gold-ink underline underline-offset-2"
                >
                  See what each package includes
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-3xl text-text-primary">Travel from abroad FAQs</h2>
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
        heading="Start planning from anywhere"
        body="Tell us your event, dates and where you are travelling from. We will confirm available hotels and inclusions in writing, then quote you directly."
        buttonLabel="Request a Personalised Quote"
        bookingTitle="Egypt festival trip from abroad"
        bookingSlug="festival-travel-egypt"
        whatsappMessage="Hi Syren — I'm planning a festival trip to Egypt from abroad and would like some help."
      />

      <section className="section bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-2xl text-text-primary">Keep reading</h2>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/egypt-festival-travel-guide" className="syren-btn-secondary">
              Egypt festival travel guide
            </Link>
            <Link href="/where-to-stay-cairo-giza-festivals" className="syren-btn-secondary">
              Where to stay
            </Link>
            <Link href="/best-time-to-visit-egypt" className="syren-btn-secondary">
              Best time to visit Egypt
            </Link>
            <Link href="/is-egypt-safe" className="syren-btn-secondary">
              Is Egypt safe?
            </Link>
          </div>
        </div>
      </section>

      <JsonLd data={jsonLd} />
    </main>
  );
}
