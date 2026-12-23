import type { Metadata } from "next";
import Link from "next/link";
import HeroShell from "@/components/ui/HeroShell";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import { HERO_IMAGES } from "@/lib/images";
import {
  SITE_URL,
  articleJsonLd,
  breadcrumbJsonLd,
  faqJsonLd,
  type Faq,
} from "@/lib/festivalSeo";
import { getPublishableDepartures } from "@/data/groupTravel";
import { events } from "@/data/events";
import { buildWhatsAppUrl } from "@/config/whatsapp";

const PATH = "/solo-travel-egypt-festivals";
const TITLE = "Solo Travel to Egypt's Festivals | Group Travel Experience";
const H1 = "Solo travel to Egypt's festivals: how Group Travel Experience works";
const DESCRIPTION =
  "How Group Travel Experience works: a small-group Egypt festival trip for solo travellers and couples, your own room, a ready-made plan and a WhatsApp concierge.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    type: "website",
    images: [{ url: HERO_IMAGES.home.src }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [HERO_IMAGES.home.src],
  },
};

const INCLUDED = [
  "Hotel — 3 to 5 star accommodation, matched to your preference.",
  "Airport transfer — the group transfer (arrive by 12:00), or a private transfer at an extra charge.",
  "Concert ticket, subject to tier availability.",
  "Our team on the ground and a WhatsApp concierge throughout your stay.",
];

const NOT_INCLUDED = [
  "International flights — you book your own.",
  "A single supplement, which may apply.",
  "Optional excursions and extra experiences — available on request and quoted separately.",
];

const faqs: Faq[] = [
  {
    question: "Is it safe for solo travellers?",
    answer:
      "Large events at the Pyramids run with managed entry and security. Follow the organiser's instructions on the night. You are never navigating Egypt alone: our team on the ground and a WhatsApp concierge are reachable throughout your stay.",
    link: { href: "/is-egypt-safe", label: "Is Egypt safe?" },
  },
  {
    question: "Do I get my own room?",
    answer:
      "Yes. Occupancy is solo (one person, one room) or couple only, and we never pair you with a stranger. Prices are per person based on 2 sharing one room; a single supplement may apply.",
  },
  {
    question: "Will I be the only solo traveller?",
    answer:
      "Group Travel Experience is designed for solo travellers and couples, and the group is small. There is no fixed group size to claim here: we confirm who is on your departure when you enquire, so you know before you book.",
  },
  {
    question: "Are flights included?",
    answer: "No. International flights are not included — you book your own flights.",
  },
  {
    question: "How do I pay?",
    answer:
      "Enquire on WhatsApp with your show night, solo or couple, and your transfer choice. Your concierge replies with the hotel, room and inclusions in writing. Nothing is charged until you approve that written summary.",
  },
  {
    question: "How do refunds work?",
    answer:
      "Refunds and cancellation are confirmed in writing before payment, so you know the terms before you pay anything.",
  },
  {
    question: "Can I customise?",
    answer:
      "Yes. Tell us how you like to travel and we will shape the departure around you. Optional excursions and extra experiences are available on request and quoted separately.",
  },
];

const BOOKING_STEPS = [
  "Choose an event and its show night.",
  "Enquire on WhatsApp with solo or couple, and your transfer choice.",
  "Your concierge replies with the hotel, room and inclusions in writing.",
  "You approve the written summary.",
  "Nothing is charged until you approve it.",
];

export default function SoloTravelEgyptFestivalsPage() {
  const departures = getPublishableDepartures();
  const whatsappHref = buildWhatsAppUrl({
    intent: "Group Travel Experience",
    productLine: "group",
  });

  const jsonLd = [
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Group Travel Experience", path: "/group-travel-experience" },
      { name: "Solo travel to Egypt's festivals", path: PATH },
    ]),
    faqJsonLd(faqs),
    articleJsonLd({
      headline: H1,
      description: DESCRIPTION,
      path: PATH,
      image: HERO_IMAGES.home.src,
    }),
  ];

  return (
    <main className="min-h-screen bg-background">
      <HeroShell
        backgroundImage={HERO_IMAGES.home.src}
        eyebrow="Group Travel Experience"
        title={H1}
        subtitle="A small-group trip around a festival for solo travellers and couples — your own room, a ready-made plan and people to share the night with."
        altText="Solo travel to Egypt's festivals — Group Travel Experience by Syren"
        heightClassName="min-h-[58vh] md:min-h-[68vh]"
      >
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href={whatsappHref} className="syren-btn">
            Enquire on WhatsApp
          </Link>
          <Link href="/group-travel-experience" className="syren-btn-secondary">
            See the Group Travel Experience
          </Link>
        </div>
      </HeroShell>

      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Group Travel Experience", path: "/group-travel-experience" },
          { name: "Solo travel to Egypt's festivals", path: PATH },
        ]}
      />

      {/* Intro */}
      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-3xl md:text-4xl text-text-primary">
            What Group Travel Experience is
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-text-secondary">
            Group Travel Experience is a small-group trip built around a festival, made for solo
            travellers and couples. You get your own room, a ready-made plan and people to share
            the night with — a way to experience an Egypt festival without doing it entirely alone.
            Our team handles the hotel, the transfers and the concert ticket, and stays on the
            ground throughout your stay.
          </p>
          <Link
            href="/group-travel-experience"
            className="mt-4 inline-block text-accent-gold-ink underline underline-offset-2"
          >
            Explore Group Travel Experience
          </Link>
        </div>
      </section>

      {/* Who it is for */}
      <section className="section border-t border-border bg-surface/30">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-3xl md:text-4xl text-text-primary">Who it is for</h2>
          <ul className="mt-4 space-y-3 text-text-secondary leading-relaxed">
            <li>• Solo travellers and couples. Age 18+.</li>
            <li>• Your own room — you are never paired with a stranger.</li>
            <li>
              • No host or group leader travels with the group. Our team is on the ground, looking
              after you throughout your stay.
            </li>
          </ul>
        </div>
      </section>

      {/* How it works */}
      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-3xl md:text-4xl text-text-primary">How it works</h2>
          <p className="mt-3 text-text-secondary leading-relaxed">
            The whole process runs over WhatsApp, in writing, before you commit.
          </p>
          <ol className="mt-6 space-y-3">
            {BOOKING_STEPS.map((step, index) => (
              <li key={step} className="flex gap-3 text-text-secondary">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-accent-gold/50 text-xs font-semibold text-accent-gold-ink">
                  {index + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
          <Link href={whatsappHref} className="syren-btn mt-8 inline-flex">
            Start your enquiry on WhatsApp
          </Link>
        </div>
      </section>

      {/* What is included */}
      <section className="section border-t border-border bg-surface/30">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-3xl md:text-4xl text-text-primary">What is included</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-border bg-background p-6">
              <h3 className="font-serif text-lg text-text-primary">Included</h3>
              <ul className="mt-3 space-y-2 text-sm text-text-secondary">
                {INCLUDED.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-border bg-background p-6">
              <h3 className="font-serif text-lg text-text-primary">What is not included</h3>
              <ul className="mt-3 space-y-2 text-sm text-text-secondary">
                {NOT_INCLUDED.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* How booking works and refunds */}
      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-3xl md:text-4xl text-text-primary">
            How booking works and refunds
          </h2>
          <p className="mt-4 text-text-secondary leading-relaxed">
            You enquire on WhatsApp, and your concierge replies with the hotel, room and
            inclusions in writing. Nothing is charged until you approve that written summary.
            Refunds and cancellation are confirmed in writing before payment, so the terms are
            always clear before any money changes hands.
          </p>
        </div>
      </section>

      {/* Departures */}
      <section className="section border-t border-border bg-surface/30">
        <div className="container-x mx-auto max-w-6xl">
          <h2 className="font-serif text-3xl md:text-4xl text-text-primary">
            Group travel departures
          </h2>
          <p className="mt-3 max-w-3xl text-text-secondary leading-relaxed">
            Each departure is built around a single event. Details such as your hotel, room and
            inclusions are confirmed in writing for your dates when you enquire.
          </p>
          {departures.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {departures.map((departure) => {
                const event = events.find((item) => item.slug === departure.eventSlug);
                return (
                  <Link
                    key={departure.id}
                    href={`/group-travel-experience/${departure.eventSlug}`}
                    className="syren-card syren-card-hover flex flex-col p-6"
                  >
                    {departure.releaseLabel && (
                      <span className="mb-2 inline-flex w-fit rounded-full border border-accent-gold/40 bg-accent-gold/10 px-3 py-1 text-[10px] uppercase tracking-wider text-accent-gold-ink">
                        {departure.releaseLabel}
                      </span>
                    )}
                    <h3 className="font-serif text-xl text-text-primary">
                      {event?.title ?? departure.name}
                    </h3>
                    <p className="mt-1 text-sm text-text-secondary">{departure.displayDates}</p>
                    <span className="mt-4 text-sm font-medium text-accent-gold-ink">
                      View departure &rarr;
                    </span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className="mt-8 text-text-secondary">
              Departures are being confirmed. Enquire on WhatsApp and we will send you the latest
              details.
            </p>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-3xl md:text-4xl text-text-primary">
            Solo travel and Group Travel Experience FAQs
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
                <div className="pb-5">
                  <p className="leading-relaxed text-text-secondary">{faq.answer}</p>
                  {faq.link && (
                    <Link
                      href={faq.link.href}
                      className="mt-2 inline-block text-sm text-accent-gold-ink underline underline-offset-2"
                    >
                      {faq.link.label}
                    </Link>
                  )}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Related links */}
      <section className="section border-t border-border bg-surface/30">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-2xl text-text-primary">Keep planning</h2>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/group-travel-experience" className="syren-btn-secondary">
              Group Travel Experience
            </Link>
            <Link href="/is-egypt-safe" className="syren-btn-secondary">
              Is Egypt safe?
            </Link>
            <Link href="/transfers" className="syren-btn-secondary">
              Private transfers
            </Link>
            <Link href="/events" className="syren-btn-secondary">
              All events
            </Link>
            <Link href="/festival-travel-egypt" className="syren-btn-secondary">
              Festival travel Egypt
            </Link>
          </div>

          <h2 className="mt-10 font-serif text-2xl text-text-primary">
            Ready to join Group Travel Experience?
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-secondary">
            Tell us which event interests you, whether you are travelling solo or as a couple, and
            your transfer choice. Your concierge will reply in writing — nothing is charged until
            you approve the written summary.
          </p>
          <Link href={whatsappHref} className="syren-btn mt-6 inline-flex">
            Enquire on WhatsApp
          </Link>
        </div>
      </section>

      <JsonLd data={jsonLd} />
    </main>
  );
}
