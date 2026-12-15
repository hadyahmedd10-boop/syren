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

const PATH = "/where-to-stay-cairo-giza-festivals";
const TITLE = "Where to Stay in Cairo & Giza for Festivals";
const DESCRIPTION =
  "Choosing where to stay for a Pyramids festival: Giza versus central Cairo, transfer times, what each area suits, and how Syren matches your hotel.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    type: "article",
    images: [{ url: HERO_IMAGES.whereToStay.src }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [HERO_IMAGES.whereToStay.src],
  },
};

const breadcrumbs = [
  { name: "Home", path: "/" },
  { name: "Festival Travel Egypt", path: "/festival-travel-egypt" },
  { name: "Where to Stay in Cairo & Giza for Festivals", path: PATH },
];

const areas = [
  {
    name: "Giza (by the Plateau)",
    best: "Closest to the venue and the Pyramids",
    detail:
      "If the priority is a short, predictable trip home after the last set, base yourself in Giza. You are near the show gates and can reach the Pyramids Plateau quickly on non-show days.",
  },
  {
    name: "Zamalek",
    best: "Dining, cafés and a calmer, leafy base",
    detail:
      "A residential island district with a strong restaurant and café scene. Roughly 30 to 45 minutes from Giza outside peak traffic, longer on festival nights.",
  },
  {
    name: "Downtown Cairo",
    best: "Central location and nightlife",
    detail:
      "The historic heart of the city, close to museums and markets. Expect a longer drive to the venue on show nights, but more to do within walking distance by day.",
  },
  {
    name: "Garden City",
    best: "Quiet and central",
    detail:
      "A calmer, more residential neighbour to Downtown, with good access across the city and a straightforward route toward Giza.",
  },
  {
    name: "Heliopolis",
    best: "Short trips and airport convenience",
    detail:
      "Close to Cairo International Airport, which suits short festival visits where you want a quick arrival and departure.",
  },
  {
    name: "New Cairo",
    best: "Modern hotels and space",
    detail:
      "East of the city, with newer hotels and shopping. The trade-off is the drive time to Giza, so it suits travellers who value space over proximity.",
  },
];

const faqs: Faq[] = [
  {
    question: "Is it better to stay in Giza or central Cairo for a festival?",
    answer:
      "Giza is best if proximity to the venue matters most, especially for multi-night events where you want short transfers home after each show. Central Cairo is better if you want dining, nightlife and the city on your doorstep, at the cost of a longer drive on show nights.",
  },
  {
    question: "How long is the transfer from central Cairo to the Pyramids?",
    answer:
      "Roughly 30 to 45 minutes outside peak traffic, and longer on festival nights when roads around Giza are busy. A private transfer with a set pickup time is the calmest option.",
  },
  {
    question: "Which hotels do you recommend?",
    answer:
      "We match your hotel to the venue, your dates and your standard, and share specific properties with you once they are confirmed for your festival dates rather than publishing names we have not verified.",
  },
  {
    question: "Can I stay somewhere different from the package hotel?",
    answer:
      "Yes. Tell us your preference when you enquire and we will build the stay around it. Extending your stay before or after the festival is also available — ask us for a quote.",
  },
];

export default function WhereToStayCairoGizaFestivalsPage() {
  const jsonLd = [
    breadcrumbJsonLd(breadcrumbs),
    articleJsonLd({
      headline: TITLE,
      description: DESCRIPTION,
      path: PATH,
      image: HERO_IMAGES.whereToStay.src,
    }),
    faqJsonLd(faqs),
  ];

  return (
    <main className="min-h-screen bg-background">
      <FestivalViewTracking page={PATH} />
      <HeroShell
        backgroundImage={HERO_IMAGES.whereToStay.src}
        eyebrow="Travel Guide"
        title="Where to Stay in Cairo & Giza for Festivals"
        subtitle="Giza puts you next to the Pyramids; central Cairo puts the city on your doorstep. Here is how to choose."
        altText="Where to stay in Cairo and Giza for festivals — Syren Travel"
        heightClassName="min-h-[55vh] md:min-h-[65vh]"
      >
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/festival-travel-egypt" className="syren-btn">
            Explore Travel Packages
          </Link>
          <Link href="/transfers" className="syren-btn-secondary">
            Private transfers
          </Link>
        </div>
      </HeroShell>

      <Breadcrumbs items={breadcrumbs} />

      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <p className="text-lg leading-relaxed text-text-secondary">
            For a Pyramids festival, where you stay is really a trade-off between proximity to the
            venue and the atmosphere of central Cairo. This guide explains what each area suits, how
            long the transfers take, and how Syren matches your hotel to your dates and standard.
          </p>
        </div>
      </section>

      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-3xl text-text-primary">The areas, and what each one suits</h2>
          <div className="mt-6 overflow-hidden rounded-2xl border border-border">
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">
                Cairo and Giza areas for festival travellers and what each suits
              </caption>
              <thead>
                <tr className="border-b border-border bg-surface/40">
                  <th
                    scope="col"
                    className="px-4 py-3 text-[11px] font-sans font-medium uppercase tracking-[0.15em] text-text-secondary"
                  >
                    Area
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-[11px] font-sans font-medium uppercase tracking-[0.15em] text-text-secondary"
                  >
                    Best for
                  </th>
                </tr>
              </thead>
              <tbody>
                {areas.map((area) => (
                  <tr key={area.name} className="border-b border-border last:border-0">
                    <td className="px-4 py-4 align-top">
                      <span className="font-serif text-base text-text-primary">{area.name}</span>
                      <span className="mt-1 block text-sm leading-relaxed text-text-secondary">
                        {area.detail}
                      </span>
                    </td>
                    <td className="px-4 py-4 align-top text-sm text-accent-gold-ink">{area.best}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-text-secondary">
            Transfer times are approximate and depend on traffic and the event&apos;s gate schedule.
          </p>
        </div>
      </section>

      <section className="section border-t border-border bg-surface/30">
        <div className="container-x mx-auto max-w-4xl space-y-6">
          <div className="rounded-2xl border border-accent-gold/40 bg-accent-gold/5 p-6">
            <h2 className="font-serif text-2xl text-text-primary">How we choose your hotel</h2>
            <p className="mt-3 leading-relaxed text-text-secondary">
              We match your hotel to three things: how close you want to be to the venue, your dates,
              and your standard. We share specific properties with you once they are confirmed for
              your festival dates — hotel names and prices are given on enquiry, not published
              unverified.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/festival-travel-egypt" className="syren-btn">
                See the packages
              </Link>
              <Link href="/transfers" className="syren-btn-secondary">
                Private transfers
              </Link>
            </div>
          </div>

          <div>
            <h2 className="font-serif text-2xl text-text-primary">A note on booking early</h2>
            <p className="mt-3 leading-relaxed text-text-secondary">
              Festival weekends are among the busiest periods of the year for Giza and central Cairo,
              so the best-matched rooms go early. Enquire with your dates and group size and we will
              hold the right options for you.
            </p>
          </div>
        </div>
      </section>

      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-3xl text-text-primary">Accommodation FAQs</h2>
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
        heading="Find the right base for your festival"
        body="Tell us your event, dates and where you would like to stay. We will confirm available hotels and inclusions in writing, then quote you directly."
        buttonLabel="Plan My Trip"
        bookingTitle="Cairo and Giza festival stays"
        bookingSlug="festival-travel-egypt"
        whatsappMessage="Hi Syren — I'd like help choosing where to stay for a festival in Egypt."
      />

      <section className="section bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-2xl text-text-primary">Keep reading</h2>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/egypt-festival-travel-guide" className="syren-btn-secondary">
              Egypt festival travel guide
            </Link>
            <Link href="/music-festivals-pyramids-giza" className="syren-btn-secondary">
              Festivals at the Pyramids
            </Link>
            <Link href="/transfers" className="syren-btn-secondary">
              Private transfers
            </Link>
            <Link href="/things-to-do-cairo" className="syren-btn-secondary">
              Things to do in Cairo
            </Link>
          </div>
        </div>
      </section>

      <JsonLd data={jsonLd} />
    </main>
  );
}
