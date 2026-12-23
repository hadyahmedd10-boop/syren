import Image from "next/image";
import Link from "next/link";
import {
  BedDouble,
  Check,
  ClipboardList,
  Minus,
  Users,
} from "lucide-react";
import Reveal from "@/components/motion/Reveal";
import ItineraryTimeline from "@/components/sections/festival/ItineraryTimeline";
import FestivalTestimonials from "@/components/sections/festival/FestivalTestimonials";
import JsonLd from "@/components/seo/JsonLd";
import CustomiseBlock from "@/components/sections/group-travel/CustomiseBlock";
import GroupTravelStickyBar from "@/components/sections/group-travel/GroupTravelStickyBar";
import { buildWhatsAppUrl } from "@/config/whatsapp";
import { getFestivalImageUrl } from "@/lib/festivalMeta";
import { faqJsonLd, type Faq } from "@/lib/festivalSeo";
import type { GroupTravelDeparture } from "@/schemas/groupTravel";
import type { Event } from "@/data/events";

type Props = {
  departure: GroupTravelDeparture;
  event: Event;
  /** Public path of this page, for analytics attribution. */
  page: string;
};

/* Copy — verbatim owner wording; only {event} and the dates are substituted. */
const H1 = "Travel alone. Arrive together.";
const TRUSTPILOT_URL = "https://www.trustpilot.com/review/syrentravel.com";
const TRUST_ITEMS = [
  "Written confirmation before any payment",
  "Nothing charged until you approve",
  "24/7 WhatsApp concierge",
  "Local team on the ground",
];

const WHY: { icon: typeof BedDouble; title: string; body: string }[] = [
  {
    icon: BedDouble,
    title: "Your own room, always",
    body: "Solo or couple occupancy, never paired with a stranger.",
  },
  {
    icon: ClipboardList,
    title: "A plan you don't have to build",
    body: "Hotel, transfers and the show organised for you.",
  },
  {
    icon: Users,
    title: "Company without pressure",
    body: "An optional welcome gathering, group dinner, festival meet-up and shared excursion. Join one, all, or just the show.",
  },
];

const ROOM_COPY =
  "Solo or couple. Your own room. 3 to 5 star hotels, matched to your preference. Prices are quoted per person based on 2 sharing; a single supplement may apply, and we confirm it in writing before you pay.";

const HANDLE_COPY =
  "Your hotel. Your airport transfer — join the group transfer (arrive by 12:00) or add a private one for an extra charge. Your concert ticket, subject to tier availability. Our team on the ground, a message away on WhatsApp.";

const INCLUDED = [
  "3 to 5 star hotel accommodation, matched to your preference",
  "Concert ticket, subject to tier availability",
  "Airport transfer — group transfer (arrive by 12:00) or a private transfer at an extra charge",
  "Our team on the ground, looking after you throughout your stay",
];

const NOT_INCLUDED = [
  "International flights — you book your own",
  "A single supplement, if you are travelling solo (it may apply)",
  "Optional excursions and extra experiences (available on request, quoted separately)",
];

const SOCIAL_MOMENTS = [
  "Welcome gathering",
  "Group dinner",
  "Festival meet-up",
  "Shared excursion",
];

const BEFORE_BOOK =
  "Age 18+. Flights are not included — you book your own. Late bookings may carry an extra ticket charge. Arrival and departure dates are confirmed when you enquire. Refunds and cancellation are confirmed in writing before payment.";

/** Build the FAQ from owner facts only. No numbers, price or availability claimed. */
function buildFaq(departure: GroupTravelDeparture): Faq[] {
  return [
    {
      question: "Who is it for?",
      answer: "The Group Travel Experience is designed for solo travellers and couples. Age 18+.",
    },
    {
      question: "Do I get my own room?",
      answer:
        "Yes. Occupancy is solo (one person, one room) or couple only — we never pair you with a stranger. Prices are quoted per person based on 2 sharing; a single supplement may apply, and we confirm it in writing before you pay.",
    },
    {
      question: "Will I be the only solo traveller?",
      answer:
        "Group Travel Experience is designed for solo travellers and couples, and the group is small. We cannot promise numbers — we confirm who is on the departure when you enquire.",
    },
    {
      question: "Is it safe for solo travellers?",
      answer:
        "Large events at the Pyramids run with managed entry and security. Follow the organiser's instructions on the night. Our team on the ground and the WhatsApp concierge are reachable throughout your stay.",
      link: { href: "/is-egypt-safe", label: "Is Egypt safe?" },
    },
    {
      question: "Are flights included?",
      answer: "No. Flights are not included — you book your own.",
    },
    {
      question: "What is the group transfer?",
      answer: `The group transfer collects you on arrival — arrive by ${departure.transferOptions.group.arrivalBy} to join it. You can add a private airport transfer instead for an extra charge.`,
    },
    {
      question: "How do I pay?",
      answer: "Your concierge sends a written summary first. Nothing is charged until you approve it.",
    },
    {
      question: "How do refunds work?",
      answer: "Refunds and cancellation are confirmed in writing before payment.",
    },
    {
      question: "Can I customise?",
      answer:
        "Yes. Tell us your dates, hotel, budget, extra nights and occupancy on WhatsApp and we'll shape the departure around you.",
    },
    {
      question: "Which show night?",
      answer: `This departure is built around ${departure.displayDates}. We confirm your show night when you enquire.`,
    },
  ];
}

/**
 * Group Travel Experience departure page body.
 *
 * A server component: it carries only presentation and links. The interactive
 * customise block, the scroll reveal and the sticky mobile bar are client
 * components. All copy is owner-supplied; the only substitutions are the event
 * name and its dates. No host, group size, price or availability is ever claimed.
 */
export default function GroupTravelDeparture({ departure, event, page }: Props) {
  const heroImage = getFestivalImageUrl(event.slug);
  const eventTitle = event.title;
  const subhead = `A small-group trip around ${eventTitle} for solo travellers and couples. Your own room, a ready-made plan and people to share the night with — whenever you want them.`;
  const enquireHref = buildWhatsAppUrl({
    intent: "Group Travel Experience",
    event: eventTitle,
    dates: departure.displayDates,
    productLine: "group",
  });
  const faq = buildFaq(departure);

  return (
    <div className="bg-background">
      {/* Hero — event image under a deep-blue-to-black scrim */}
      <section className="relative isolate w-full overflow-hidden">
        <Image
          src={heroImage}
          alt={eventTitle}
          fill
          priority
          sizes="100vw"
          className="absolute inset-0 object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgba(10,37,64,0.78), rgba(10,37,64,0.55) 42%, rgba(0,0,0,0.86))",
          }}
        />
        <div className="on-dark relative z-10 container-x mx-auto flex min-h-[62vh] max-w-4xl flex-col items-center justify-center py-24 text-center md:min-h-[70vh] md:py-28">
          {departure.releaseLabel && (
            <span className="inline-flex items-center rounded-full border border-accent-gold/50 bg-black/40 px-3 py-1 text-[10px] uppercase tracking-[0.3em] text-accent-gold-ink">
              {departure.releaseLabel}
            </span>
          )}
          <h1 className="mt-5 font-serif text-4xl text-accent-gold-ink md:text-6xl">{H1}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-text-primary md:text-lg">
            {subhead}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={enquireHref}
              target="_blank"
              rel="noopener noreferrer"
              className="syren-btn justify-center"
            >
              Enquire on WhatsApp
            </a>
            <a href="#customise" className="syren-btn-secondary justify-center">
              Customise Your Experience
            </a>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-y border-accent-gold/30 bg-[var(--royal-blue-deep)] on-dark">
        <div className="container-x mx-auto max-w-6xl py-5">
          <ul className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-center text-xs text-text-secondary md:text-sm">
            {TRUST_ITEMS.map((item) => (
              <li key={item} className="flex items-center gap-3">
                <span aria-hidden className="text-accent-gold-ink">
                  ·
                </span>
                <span>{item}</span>
              </li>
            ))}
            <li className="flex items-center gap-3">
              <span aria-hidden className="text-accent-gold-ink">
                ·
              </span>
              <Link href={TRUSTPILOT_URL} className="text-accent-gold-ink hover:underline">
                Read our reviews on Trustpilot
              </Link>
            </li>
          </ul>
        </div>
      </section>

      {/* Customise — after hero */}
      <CustomiseBlock
        id="customise"
        page={page}
        eventTitle={eventTitle}
        dates={departure.displayDates}
      />

      {/* Why travel this way */}
      <section className="section border-t border-border bg-surface/20">
        <div className="container-x mx-auto max-w-5xl">
          <Reveal>
            <h2 className="font-serif text-3xl text-text-primary">Why travel this way</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {WHY.map((card, index) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="rounded-2xl border border-border bg-background p-6"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-royal-blue" aria-hidden>
                        <Icon size={22} />
                      </span>
                      <span className="font-serif text-sm text-accent-gold-ink">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="mt-4 font-serif text-xl text-text-primary">{card.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-text-secondary">{card.body}</p>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* What your trip looks like */}
      <section id="itinerary" className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <Reveal>
            <h2 className="font-serif text-3xl text-text-primary">What your trip looks like</h2>
            <p className="mt-2 text-sm text-text-secondary">
              An illustrative day-by-day, built around the show at its centre. Your final plan is
              confirmed in writing before any payment.
            </p>
            <ItineraryTimeline
              className="mt-6"
              illustrative
              days={departure.itinerary.map((day) => ({
                day: day.day,
                title: day.title,
                description: day.description,
                badge: day.badge,
                items: day.items,
              }))}
            />
          </Reveal>
        </div>
      </section>

      {/* Customise — after itinerary */}
      <CustomiseBlock page={page} eventTitle={eventTitle} dates={departure.displayDates} />

      {/* Meet people, your way */}
      <section className="section border-t border-border bg-surface/20">
        <div className="container-x mx-auto max-w-4xl">
          <Reveal>
            <h2 className="font-serif text-3xl text-text-primary">Meet people, your way</h2>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary">
              Optional moments to meet the others around the show — join one, all, or just the
              show. Nothing is compulsory, details are confirmed on enquiry, and free time is
              always protected.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {SOCIAL_MOMENTS.map((moment) => (
                <li
                  key={moment}
                  className="rounded-full border border-royal-blue/30 bg-royal-blue/5 px-3 py-1.5 text-sm text-text-primary"
                >
                  {moment}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Your room, your rules */}
      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <Reveal>
            <h2 className="font-serif text-3xl text-text-primary">Your room, your rules</h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-text-secondary">{ROOM_COPY}</p>
            <div className="mt-6 rounded-2xl border border-royal-blue/25 bg-royal-blue/5 p-6">
              <h3 className="font-serif text-lg text-text-primary">Arrival and departure</h3>
              <p className="mt-2 text-sm text-text-secondary">
                Arrival and departure dates are confirmed when you enquire, and we send them in
                writing before any payment.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Customise — after rooms */}
      <CustomiseBlock page={page} eventTitle={eventTitle} dates={departure.displayDates} />

      {/* What is included / what is not */}
      <section className="section border-t border-border bg-surface/20">
        <div className="container-x mx-auto max-w-4xl">
          <Reveal>
            <h2 className="font-serif text-3xl text-text-primary">
              What is included — and what is not
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-text-secondary">
              {HANDLE_COPY}
            </p>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-border bg-background p-5">
                <h3 className="font-serif text-lg text-text-primary">Included</h3>
                <ul className="mt-3 space-y-2 text-sm text-text-secondary">
                  {INCLUDED.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check size={16} className="mt-0.5 shrink-0 text-accent-gold-ink" aria-hidden />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-border bg-background p-5">
                <h3 className="font-serif text-lg text-text-primary">Not included</h3>
                <ul className="mt-3 space-y-2 text-sm text-text-secondary">
                  {NOT_INCLUDED.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Minus size={16} className="mt-0.5 shrink-0 text-text-secondary" aria-hidden />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Who it is for */}
      <section className="section border-t border-border bg-background">
        <div className="container-x mx-auto max-w-4xl">
          <Reveal>
            <h2 className="font-serif text-3xl text-text-primary">Who it is for</h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-text-secondary">
              Solo travellers, couples, or anyone who would like company around the show. Age 18+.
              A small-group trip, with our team on the ground — no host or group leader travels with
              the group.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Before you book */}
      <section className="section border-t border-accent-gold/30 bg-[var(--royal-blue-deep)] on-dark">
        <div className="container-x mx-auto max-w-4xl">
          <Reveal>
            <h2 className="font-serif text-3xl text-text-primary">Before you book</h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-text-secondary">
              {BEFORE_BOOK}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Real traveller reviews — same component and data as the package pages (§3). */}
      <FestivalTestimonials
        eventSlug={event.slug}
        eventName={eventTitle}
        productLine="group"
      />

      {/* FAQ */}
      <section className="section border-t border-border bg-surface/20">
        <div className="container-x mx-auto max-w-4xl">
          <h2 className="font-serif text-3xl text-text-primary">Frequently asked questions</h2>
          <div className="mt-4 border-t border-border">
            {faq.map((item) => (
              <details key={item.question} className="group border-b border-border">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5">
                  <span className="font-serif text-lg text-text-primary transition-colors group-hover:text-accent-gold-ink">
                    {item.question}
                  </span>
                  <span
                    className="shrink-0 text-xl leading-none text-text-secondary transition-transform duration-300 group-open:rotate-45 group-hover:text-accent-gold-ink"
                    aria-hidden
                  >
                    +
                  </span>
                </summary>
                <p className="pb-5 leading-relaxed text-text-secondary">
                  {item.answer}
                  {item.link && (
                    <>
                      {" "}
                      <Link href={item.link.href} className="text-accent-gold-ink hover:underline">
                        {item.link.label}
                      </Link>
                    </>
                  )}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="section border-t border-accent-gold/30 bg-[var(--royal-blue-deep)] on-dark">
        <div className="container-x mx-auto max-w-3xl text-center">
          <h2 className="font-serif text-3xl text-text-primary">Travel alone. Arrive together.</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-text-secondary">
            Enquire on WhatsApp and your concierge confirms the hotel, room and inclusions in
            writing. Nothing is paid until you approve the written summary.
          </p>
          <p className="mt-4 text-sm text-text-secondary">
            Price on request. Solo or couple occupancy, 18+.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={enquireHref}
              target="_blank"
              rel="noopener noreferrer"
              className="syren-btn justify-center"
            >
              Enquire on WhatsApp
            </a>
            <Link href="/group-travel-experience" className="syren-btn-secondary justify-center">
              See all departures
            </Link>
          </div>
        </div>
      </section>

      {/* Customise — final CTA */}
      <CustomiseBlock page={page} eventTitle={eventTitle} dates={departure.displayDates} />

      <div className="container-x mx-auto max-w-4xl py-6">
        <Link href="/group-travel-experience" className="text-sm text-accent-gold-ink hover:underline">
          ← Back to Group Travel Experience
        </Link>
      </div>

      <GroupTravelStickyBar eventTitle={eventTitle} dates={departure.displayDates} page={page} />

      <JsonLd data={faqJsonLd(faq)} />
    </div>
  );
}
