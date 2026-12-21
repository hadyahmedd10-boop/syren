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

const PATH = "/music-festivals-pyramids-giza";
const TITLE = "Music Festivals at the Pyramids of Giza";
const DESCRIPTION =
  "Why the Pyramids of Giza host the world's most striking music festivals, which editions are confirmed for 2027, and how to plan your trip with Syren.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    type: "article",
    images: [{ url: HERO_IMAGES.pyramidsVenues.src }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [HERO_IMAGES.pyramidsVenues.src],
  },
};

const breadcrumbs = [
  { name: "Home", path: "/" },
  { name: "Festival Travel Egypt", path: "/festival-travel-egypt" },
  { name: "Music Festivals at the Pyramids of Giza", path: PATH },
];

const faqs: Faq[] = [
  {
    question: "Which festivals take place at the Pyramids of Giza?",
    answer:
      "Several international electronic music events now use the Great Pyramids of Giza as a backdrop. The confirmed 2027 editions with travel packages are Anyma's ÆDEN MILLENNIUM on 19 and 26 March, Zamna's 10th Anniversary from 21 to 24 May and the Starlight Festival on 5 and 6 November.",
  },
  {
    question: "Can you see the Pyramids from the festival?",
    answer:
      "Yes — the Pyramids of Giza are the setting for these events, which is what makes them distinctive. Exact stage positions and sightlines are set by each organiser and published closer to the date.",
  },
  {
    question: "How close can I stay to the Pyramids for a festival?",
    answer:
      "Giza hotels put you closest to the venue and the Pyramids themselves. Central Cairo districts such as Zamalek and Downtown offer more dining and nightlife, roughly 30 to 45 minutes from Giza outside peak traffic.",
  },
  {
    question: "How do I get to the Pyramids for an event?",
    answer:
      "Cairo International Airport (CAI) is the gateway. A private transfer to Giza takes roughly 45 to 90 minutes depending on traffic, and we arrange private hotel-to-venue transfers on event nights.",
  },
  {
    question: "Are the Pyramids open to visit around the festival?",
    answer:
      "The Giza Plateau is one of the world's great archaeological sites and is visited on its own schedule. A guided day at the Pyramids and the Sphinx with a licensed Egyptologist can be added to any festival package.",
  },
];

export default function MusicFestivalsPyramidsGizaPage() {
  const jsonLd = [
    breadcrumbJsonLd(breadcrumbs),
    articleJsonLd({
      headline: TITLE,
      description: DESCRIPTION,
      path: PATH,
      image: HERO_IMAGES.pyramidsVenues.src,
    }),
    faqJsonLd(faqs),
  ];

  return (
    <main className="min-h-screen bg-background">
      <FestivalViewTracking page={PATH} />
      <HeroShell
        backgroundImage={HERO_IMAGES.pyramidsVenues.src}
        eyebrow="Travel Guide"
        title="Music Festivals at the Pyramids of Giza"
        subtitle="The last surviving wonder of the ancient world, as a stage for electronic music — and how to experience it well."
        altText="Music festivals at the Pyramids of Giza — Syren Travel"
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
            There is no other festival setting like it. The Great Pyramids of Giza have stood for
            more than four thousand years; for a handful of nights each year they also become the
            backdrop for some of the world&apos;s most ambitious electronic music events. This guide
            explains why the Pyramids host festivals, which editions are confirmed, and how to plan a
            trip around one of them.
          </p>
        </div>
      </section>

      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl space-y-8">
          <div>
            <h2 className="font-serif text-3xl text-text-primary">Why the Pyramids work as a venue</h2>
            <p className="mt-3 leading-relaxed text-text-secondary">
              The Giza Plateau sits just west of Cairo, close enough to the city to be reachable but
              far enough to feel like another world. The scale is the point: the Pyramids and the
              Sphinx dwarf everything around them, and artists and organisers build their productions
              around that silhouette. It is a setting that makes a night feel like an event, not just
              a concert.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-2xl text-text-primary">Confirmed editions at Giza</h2>
            <p className="mt-3 text-text-secondary leading-relaxed">
              We only list an event once it is officially announced. The confirmed 2027 editions with
              Syren travel packages are:
            </p>
            <ul className="mt-6 space-y-4">
              <li className="rounded-2xl border border-accent-gold/30 bg-surface/30 p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-serif text-lg text-text-primary">
                    Anyma — ÆDEN MILLENNIUM
                  </h3>
                  <span className="text-sm text-accent-gold-ink">19 &amp; 26 March 2027</span>
                </div>
                <Link
                  href="/anyma-egypt-2027"
                  className="mt-2 inline-block text-sm text-accent-gold-ink underline underline-offset-2"
                >
                  Anyma Egypt 2027 travel guide
                </Link>
              </li>
              <li className="rounded-2xl border border-accent-gold/30 bg-surface/30 p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-serif text-lg text-text-primary">
                    Zamna Giza — 10th Anniversary
                  </h3>
                  <span className="text-sm text-accent-gold-ink">21–23 May 2027</span>
                </div>
                <Link
                  href="/zamna-egypt-travel"
                  className="mt-2 inline-block text-sm text-accent-gold-ink underline underline-offset-2"
                >
                  Zamna Egypt travel guide
                </Link>
              </li>
              <li className="rounded-2xl border border-accent-gold/30 bg-surface/30 p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-serif text-lg text-text-primary">Starlight Festival</h3>
                  <span className="text-sm text-accent-gold-ink">5–6 November 2027</span>
                </div>
                <Link
                  href="/starlight-festival-egypt"
                  className="mt-2 inline-block text-sm text-accent-gold-ink underline underline-offset-2"
                >
                  Starlight Festival Egypt travel guide
                </Link>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-accent-gold/40 bg-accent-gold/5 p-6">
            <h2 className="font-serif text-2xl text-text-primary">Syren&apos;s role</h2>
            <p className="mt-3 leading-relaxed text-text-secondary">
              Syren is not the festival organiser. We are the local travel coordinator: we arrange the
              hotel, the private airport and venue transfers and a WhatsApp concierge for the whole
              trip, so your only responsibility is getting to Cairo. Festival tickets are arranged
              separately and priced by availability.
            </p>
            <div className="mt-5">
              <Link href="/festival-travel-egypt" className="syren-btn">
                Explore Travel Packages
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section border-t border-border bg-surface/30">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-3xl text-text-primary">Planning around a Pyramids festival</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-border bg-background p-6">
              <h3 className="font-serif text-lg text-text-primary">Choosing where to stay</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                Giza is the closest base and the easiest on show nights. Central Cairo trades
                proximity for atmosphere, dining and nightlife.
              </p>
              <Link
                href="/where-to-stay-cairo-giza-festivals"
                className="mt-3 inline-block text-sm text-accent-gold-ink underline underline-offset-2"
              >
                Where to stay guide
              </Link>
            </div>
            <div className="rounded-2xl border border-border bg-background p-6">
              <h3 className="font-serif text-lg text-text-primary">Getting there and back</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                Private transfers remove the guesswork on event nights. We match the pickup time to
                the organiser&apos;s gate schedule.
              </p>
              <Link
                href="/transfers"
                className="mt-3 inline-block text-sm text-accent-gold-ink underline underline-offset-2"
              >
                Private transfers
              </Link>
            </div>
            <div className="rounded-2xl border border-border bg-background p-6">
              <h3 className="font-serif text-lg text-text-primary">Seeing the Pyramids properly</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                A guided day at the Pyramids and the Sphinx with a licensed Egyptologist is included in
                the Signature tier and can be added to any package.
              </p>
              <Link
                href="/experiences"
                className="mt-3 inline-block text-sm text-accent-gold-ink underline underline-offset-2"
              >
                Explore experiences
              </Link>
            </div>
            <div className="rounded-2xl border border-border bg-background p-6">
              <h3 className="font-serif text-lg text-text-primary">Extending the trip</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                Add a Nile cruise between Aswan and Luxor or a few nights on the Red Sea around the
                event. We sequence it so nothing clashes.
              </p>
              <Link
                href="/nile-cruises"
                className="mt-3 inline-block text-sm text-accent-gold-ink underline underline-offset-2"
              >
                Nile cruises
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-3xl text-text-primary">Pyramids festival FAQs</h2>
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
        heading="Ask about a Pyramids festival"
        body="Tell us which edition you are considering and how you want to travel. We will confirm available hotels and inclusions in writing, then quote you directly."
        buttonLabel="Plan My Trip"
        bookingTitle="Pyramids festival travel"
        bookingSlug="festival-travel-egypt"
        whatsappMessage="Hi Syren — I'd like to plan a trip to a festival at the Pyramids of Giza."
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
            <Link href="/things-to-do-cairo" className="syren-btn-secondary">
              Things to do in Cairo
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
