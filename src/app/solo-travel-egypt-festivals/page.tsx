import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  BedDouble,
  ClipboardList,
  MapPin,
  Users,
} from "lucide-react";
import HeroShell from "@/components/ui/HeroShell";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import Reveal from "@/components/motion/Reveal";
import EnquiryTrigger from "@/components/forms/EnquiryTrigger";
import ExperiencesCarousel from "@/components/sections/festival/ExperiencesCarousel";
import { getPublishableDepartures } from "@/data/groupTravel";
import { events } from "@/data/events";
import { getFestivalImageUrl } from "@/lib/festivalMeta";
import { getLandingPathForEventSlug } from "@/data/festivalPackages";
import {
  SITE_URL,
  breadcrumbJsonLd,
  faqJsonLd,
  type Faq,
} from "@/lib/festivalSeo";

const PATH = "/solo-travel-egypt-festivals";
const TITLE = "Solo Travel to Egypt Festivals: Trips & Packages | Syren";
const H1 = "Going to an Egypt festival on your own? You won't be.";
const DESCRIPTION =
  "Solo or couple at an Egypt festival? Own room, hotel and transfers handled by a local team. Private packages from USD 650.";

const DEPARTURES = getPublishableDepartures();
const HERO_SLUG = DEPARTURES[0]?.eventSlug ?? "anyma-pyramids";
const HERO_IMAGE = getFestivalImageUrl(HERO_SLUG);

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    type: "website",
    images: [{ url: HERO_IMAGE, width: 1200, height: 630, alt: "Egypt festival travel with Syren" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [HERO_IMAGE],
  },
};

const TRUST_CHIPS = [
  "Written confirmation before payment",
  "Local team on the ground",
  "24/7 WhatsApp concierge",
];

const WHY: { icon: typeof BedDouble; title: string; body: string }[] = [
  {
    icon: BedDouble,
    title: "Your own room, always",
    body: "Solo or couple occupancy — you are never paired with a stranger.",
  },
  {
    icon: ClipboardList,
    title: "A plan you don't have to build",
    body: "Hotel, transfers and the concert ticket, organised for you.",
  },
  {
    icon: Users,
    title: "Company when you want it",
    body: "An optional welcome gathering and shared moments. Join what you like.",
  },
  {
    icon: MapPin,
    title: "A local team on the ground",
    body: "Our team in Egypt and a 24/7 WhatsApp concierge throughout your stay.",
  },
];

const STEPS = [
  {
    title: "Choose your event",
    body: "Pick one of the departures above and the show night that suits you.",
  },
  {
    title: "Tell us your plans",
    body: "Message your concierge on WhatsApp with solo or couple and your transfer choice.",
  },
  {
    title: "Get your written plan",
    body: "Your concierge replies with the hotel, room and inclusions in writing.",
  },
  {
    title: "Approve and travel",
    body: "Nothing is charged until you approve the written summary.",
  },
];

const FAQS: Faq[] = [
  {
    question: "Is it safe for solo travellers?",
    answer:
      "Large events at the Pyramids run with managed entry and security. Follow the organiser's instructions on the night. Our team on the ground and the WhatsApp concierge are reachable throughout your stay.",
    link: { href: "/is-egypt-safe", label: "Is Egypt safe?" },
  },
  {
    question: "Do I get my own room?",
    answer:
      "Yes. Occupancy is solo (one person, one room) or couple only — we never pair you with a stranger. Prices are quoted per person based on 2 sharing; a single supplement may apply, and we confirm it in writing before you pay.",
  },
  {
    question: "Are flights included?",
    answer: "No. Flights are not included — you book your own.",
  },
  {
    question: "How do I pay?",
    answer: "Your concierge sends a written summary first. Nothing is charged until you approve it.",
  },
  {
    question: "Can I customise?",
    answer:
      "Yes. Tell us your dates, hotel, budget, extra nights and occupancy on WhatsApp and we'll shape the departure around you.",
  },
];

export default function SoloTravelEgyptFestivalsPage() {
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Egypt festival group trips for solo travellers and couples",
    itemListElement: DEPARTURES.map((departure, index) => {
      const event = events.find((item) => item.slug === departure.eventSlug);
      return {
        "@type": "ListItem",
        position: index + 1,
        name: event?.title ?? departure.eventSlug,
        url: `${SITE_URL}/group-travel-experience/${departure.eventSlug}`,
      };
    }),
  };

  const jsonLd = [
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Group Travel Experience", path: "/group-travel-experience" },
      { name: "Solo travel to Egypt festivals", path: PATH },
    ]),
    faqJsonLd(FAQS),
    itemListJsonLd,
  ];

  return (
    <main className="min-h-screen bg-background">
      {/* 1. Hero */}
      <HeroShell
        backgroundImage={HERO_IMAGE}
        eyebrow="Group Travel Experience"
        title={H1}
        subtitle="Small-group festival trips for solo travellers and couples — your own room, a plan you don't have to build, and a local team on the ground."
        altText="Solo travellers and couples on a group festival trip in Egypt with Syren"
        heightClassName="min-h-[60vh] md:min-h-[70vh]"
      >
        <div className="flex flex-col items-center gap-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="#upcoming-events" className="syren-btn justify-center">
              See upcoming trips
            </Link>
            <EnquiryTrigger
              className="syren-btn-secondary justify-center"
              experienceTitle="Group Travel Experience"
              experienceSlug={HERO_SLUG}
              page={PATH}
              sourceTag="solo-guide-hero"
            >
              Plan my trip
            </EnquiryTrigger>
          </div>
          <ul className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs md:text-sm">
            {TRUST_CHIPS.map((chip) => (
              <li key={chip} className="flex items-center gap-3 text-text-secondary">
                <span aria-hidden className="text-accent-gold-ink">
                  ·
                </span>
                <span>{chip}</span>
              </li>
            ))}
          </ul>
        </div>
      </HeroShell>

      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Group Travel Experience", path: "/group-travel-experience" },
          { name: "Solo travel to Egypt festivals", path: PATH },
        ]}
      />

      {/* 2. Upcoming events */}
      <section id="upcoming-events" className="section scroll-mt-24 border-t border-border bg-background">
        <div className="container-x mx-auto max-w-6xl">
          <Reveal>
            <h2 className="font-serif text-3xl md:text-4xl text-text-primary">Upcoming events</h2>
            <p className="mt-3 max-w-3xl leading-relaxed text-text-secondary">
              Four departures, each built around a single show, for solo travellers and couples.
              Hotel, transfers and ticket are handled; your own room is standard.
            </p>
          </Reveal>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {DEPARTURES.map((departure, index) => {
              const event = events.find((item) => item.slug === departure.eventSlug);
              const title = event?.title ?? departure.eventSlug;
              const alt = event
                ? `${event.title}, ${event.displayDate ?? event.date}, ${event.city}`
                : title;
              return (
                <Reveal key={departure.id} delay={index * 0.05}>
                  <article className="syren-card flex h-full flex-col overflow-hidden">
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <Image
                        src={getFestivalImageUrl(departure.eventSlug)}
                        alt={alt}
                        fill
                        sizes="(max-width: 640px) 100vw, 50vw"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="font-serif text-xl text-text-primary">{title}</h3>
                      <p className="mt-1 text-sm text-text-secondary">{departure.displayDates}</p>
                      <div className="mt-5 flex flex-col gap-3">
                        <Link
                          href={`/group-travel-experience/${departure.eventSlug}`}
                          className="syren-btn justify-center"
                        >
                          Group trip for solo &amp; couples
                        </Link>
                        <Link
                          href={getLandingPathForEventSlug(departure.eventSlug)}
                          className="syren-btn-secondary justify-center"
                        >
                          Private packages from USD 650
                        </Link>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Why solo travellers choose us */}
      <section className="section border-t border-border bg-surface/20">
        <div className="container-x mx-auto max-w-6xl">
          <Reveal>
            <h2 className="font-serif text-3xl md:text-4xl text-text-primary">
              Why solo travellers choose us
            </h2>
          </Reveal>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map((card, index) => {
              const Icon = card.icon;
              return (
                <Reveal key={card.title} delay={index * 0.05}>
                  <div className="h-full rounded-2xl border border-border bg-background p-6">
                    <span className="text-royal-blue" aria-hidden>
                      <Icon size={22} />
                    </span>
                    <h3 className="mt-4 font-serif text-lg text-text-primary">{card.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-text-secondary">{card.body}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. How it works */}
      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-5xl">
          <Reveal>
            <h2 className="font-serif text-3xl md:text-4xl text-text-primary">How it works</h2>
            <p className="mt-3 max-w-3xl leading-relaxed text-text-secondary">
              The whole process runs over WhatsApp, in writing, before you commit.
            </p>
          </Reveal>
          <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <li key={step.title} className="rounded-2xl border border-border bg-surface/20 p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-accent-gold/50 font-serif text-sm text-accent-gold-ink">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-4 font-serif text-lg text-text-primary">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 5. Experiences carousel */}
      <ExperiencesCarousel eventSlug={HERO_SLUG} productLine="group" />

      {/* 6. FAQ */}
      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-3xl md:text-4xl text-text-primary">
            Solo festival travel FAQs
          </h2>
          <div className="mt-4 border-t border-border">
            {FAQS.map((faq) => (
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

      {/* 7. Closing CTA */}
      <section className="section border-t border-accent-gold/30 bg-[var(--royal-blue-deep)] on-dark">
        <div className="container-x mx-auto max-w-3xl text-center">
          <h2 className="font-serif text-3xl md:text-4xl text-text-primary">
            Ready to go, without going alone?
          </h2>
          <p className="mx-auto mt-3 max-w-xl leading-relaxed text-text-secondary">
            Tell us your event, whether you are travelling solo or as a couple, and your transfer
            choice. Your concierge replies in writing — nothing is charged until you approve it.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <EnquiryTrigger
              className="syren-btn justify-center"
              experienceTitle="Group Travel Experience"
              experienceSlug={HERO_SLUG}
              page={PATH}
              sourceTag="solo-guide-cta"
            >
              Plan my trip
            </EnquiryTrigger>
            <Link href="/group-travel-experience" className="syren-btn-secondary justify-center">
              See every group trip
            </Link>
          </div>
        </div>
      </section>

      <JsonLd data={jsonLd} />
    </main>
  );
}
