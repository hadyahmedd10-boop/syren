import type { Metadata } from "next";
import Link from "next/link";
import FestivalLanding from "@/components/sections/festival/FestivalLanding";
import { getPackagesByEventSlug } from "@/data/festivalPackages";
import { getFestivalImage, getFestivalImageUrl, safeTicketUrl } from "@/lib/festivalMeta";
import { SITE_URL, eventJsonLd } from "@/lib/festivalSeo";
import { events } from "@/data/events";

const PATH = "/zamna-egypt-travel";
const TITLE = "Zamna Egypt 2027 Travel Packages";
const DESCRIPTION =
  "Zamna Egypt travel: book packages for Zamna at the Pyramids of Giza, 21–24 May 2027, and explore the South Sinai edition, 20–22 November 2026.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    type: "website",
    images: [{ url: getFestivalImageUrl("zamna-giza-10th-anniversary") }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [getFestivalImageUrl("zamna-giza-10th-anniversary")],
  },
};

const southSinai = events.find((e) => e.slug === "zamna-south-sinai");
const southSinaiTickets = safeTicketUrl(southSinai?.ticketUrl);
const packages = getPackagesByEventSlug("zamna-giza-10th-anniversary");

const included = Array.from(
  new Set(packages.flatMap((p) => p.includes.filter((i) => i.confirmed).map((i) => i.text)))
);
const notIncluded = Array.from(new Set(packages.flatMap((p) => p.excludes)));

const faqs = [
  {
    question: "When is the next Zamna Giza edition?",
    answer:
      "Zamna's 10th Anniversary World Tour returns to the Pyramids of Giza from 21 to 24 May 2027. Syren arranges hotels, private transfers and concierge support around the four festival days.",
  },
  {
    question: "Where is Zamna playing in Egypt in November 2026?",
    answer:
      "Zamna's South Sinai edition takes place in Khoroum Valley, in the Sharm El-Sheikh region of South Sinai, from 20 to 22 November 2026. It is a three-day desert festival, a very different setting from the Giza Plateau.",
  },
  {
    question: "How do I get Zamna Egypt tickets?",
    answer:
      "Tickets are sold through Zamna's official channels, not by Syren. We link to the official source and we never resell tickets or add a markup.",
  },
  {
    question: "What did the previous Zamna Giza editions look like?",
    answer:
      "Zamna debuted at the Giza Plateau in April 2025 and returned for a second Giza edition in April 2026, both built around the Pyramids as a backdrop. Those editions are in the past, so they are shown here for context rather than as bookable trips.",
  },
  {
    question: "How do I get to the Giza Plateau for a Zamna edition?",
    answer:
      "Fly into Cairo International Airport (CAI), then take a private transfer to Giza — roughly 45 to 90 minutes depending on traffic. For the South Sinai edition, Sharm El-Sheikh International Airport (SSH) is the gateway to Khoroum Valley.",
  },
  {
    question: "Where should I stay for a Zamna Giza edition?",
    answer:
      "Giza hotels put you closest to the venue. Central Cairo districts such as Zamalek and Downtown offer more dining and nightlife, with a longer transfer on festival nights.",
  },
  {
    question: "Is it safe to travel to Egypt for Zamna?",
    answer:
      "Egypt hosts large international events at the Pyramids and in South Sinai with managed entry and visible security. Use licensed transport, follow the organiser's instructions and keep to official routes. Our Egypt safety guide covers the practical detail.",
  },
  {
    question: "How long should I stay for a Zamna Egypt trip?",
    answer:
      "For a Giza edition, our packages run six nights, arriving 20 May and departing 26 May 2027, covering the full festival run with time for the Grand Egyptian Museum and Giza itself. For the South Sinai edition, add travel days from Sharm El-Sheikh and consider a few nights by the Red Sea.",
  },
  {
    question: "What else can I do in Egypt around Zamna?",
    answer:
      "Near Giza you have the Grand Egyptian Museum, Saqqara and Old Cairo. From Sharm El-Sheikh you have Red Sea diving and desert trips. Aswan and Luxor pair well with a Nile cruise if you have a week or more.",
  },
];

export default function ZamnaEgyptTravelPage() {
  return (
    <FestivalLanding
      path={PATH}
      heroImage={getFestivalImage("zamna-giza-10th-anniversary")}
      heroEyebrow="Festival Travel"
      h1="Zamna Egypt Travel"
      heroSubtitle="Zamna returns to the Pyramids of Giza, 21–24 May 2027, plus the South Sinai edition, 20–22 November 2026"
      heroActions={
        <>
          <Link href="#packages" className="syren-btn">
            Start planning my trip
          </Link>
          {southSinai && (
            <Link href={`/events/${southSinai.slug}`} className="syren-btn-secondary">
              South Sinai edition
            </Link>
          )}
        </>
      }
      summary="Zamna has become one of Egypt's flagship electronic music brands, debuting at the Giza Plateau in April 2025 and returning to Giza in April 2026. The 10th Anniversary World Tour returns to the Pyramids of Giza from 21 to 24 May 2027, while Zamna's South Sinai edition runs 20–22 November 2026 in Khoroum Valley. Syren arranges hotels, private transfers and concierge support around each edition."
      keyFacts={[
        { label: "Next Giza edition", value: "21–24 May 2027, Pyramids of Giza" },
        { label: "South Sinai edition", value: "20–22 November 2026, Khoroum Valley" },
        { label: "Edition history", value: "Giza Plateau debut April 2025, second Giza edition April 2026" },
        ...(southSinaiTickets
          ? [
              {
                label: "Official tickets",
                value: "Techno and Chill (official platform)",
                href: southSinaiTickets,
              },
            ]
          : []),
      ]}
      packagesEventSlug="zamna-giza-10th-anniversary"
      packagesHeading="Zamna travel packages"
      packagesIntro="Zamna returns to the Pyramids of Giza, 21–24 May 2027. Our packages run six nights, arriving 20 May and departing 26 May. Choose the package that fits how you want to travel and we will send confirmed inclusions and a written quote for your dates."
      extraSections={
        <div className="space-y-6">
          <div className="rounded-2xl border border-accent-gold/40 bg-accent-gold/5 p-6">
            <h2 className="font-serif text-2xl text-text-primary">
              Zamna Giza: 21–24 May 2027
            </h2>
            <p className="mt-3 leading-relaxed text-text-secondary">
              Zamna's 10th Anniversary World Tour returns to the Pyramids of Giza for four days,
              21–24 May 2027. We arrange hotels and private transfers around the festival, and can
              add the Pyramids, the Grand Egyptian Museum and Old Cairo alongside.
            </p>
            <Link href="#packages" className="syren-btn mt-5">
              Start planning my trip
            </Link>
          </div>

          <div className="rounded-2xl border border-border bg-surface/40 p-6">
            <h2 className="font-serif text-2xl text-text-primary">Zamna in Egypt: edition history</h2>
            <div className="mt-4 space-y-5">
              <div className="border-b border-border pb-5">
                <h3 className="font-medium text-text-primary">April 2025 — Giza Plateau debut</h3>
                <p className="mt-1 text-sm leading-relaxed text-text-secondary">
                  Zamna's first Egyptian edition brought electronic music to the Great Pyramids of
                  Giza, establishing the Pyramids as a festival backdrop.
                </p>
              </div>
              <div className="border-b border-border pb-5">
                <h3 className="font-medium text-text-primary">April 2026 — second Giza edition</h3>
                <p className="mt-1 text-sm leading-relaxed text-text-secondary">
                  Zamna returned to the Giza Plateau for a second edition, with multi-day programming
                  and daytime experiences across Cairo and Giza.
                </p>
              </div>
              <div>
                <h3 className="font-medium text-text-primary">
                  November 2026 — South Sinai, Sharm El-Sheikh region
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-text-secondary">
                  Zamna moves to Khoroum Valley in South Sinai for a three-day desert edition, 20–22
                  November 2026, near Sharm El-Sheikh.
                </p>
                {southSinai && (
                  <Link
                    href={`/events/${southSinai.slug}`}
                    className="mt-2 inline-block text-sm text-accent-gold-ink underline underline-offset-2"
                  >
                    South Sinai edition details
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      }
      whereToStay={
        <>
          <p>
            For a Giza edition, Giza is the closest base to the venue. Central Cairo districts such
            as Zamalek, Downtown and Garden City offer more restaurants and nightlife, roughly 30 to
            45 minutes from Giza outside peak traffic.
          </p>
          <p>
            For the South Sinai edition, most travellers stay in Sharm El-Sheikh or at desert camps
            near Khoroum Valley. Accommodation there is organised around the festival itself, and we
            confirm options once the edition's logistics are published.
          </p>
          <p>
            We quote specific hotels once we know your dates and standard rather than publishing
            names we have not confirmed.
          </p>
        </>
      }
      howToGetThere={
        <>
          <p>
            For Giza editions, fly into Cairo International Airport (CAI), then transfer to Giza —
            roughly 45 to 90 minutes depending on traffic. For the South Sinai edition, Sharm
            El-Sheikh International Airport (SSH) is the gateway to Khoroum Valley.
          </p>
          <p>
            We arrange private airport pickups and hotel-to-venue transfers for festival guests. See{" "}
            <Link href="/transfers" className="text-accent-gold-ink underline underline-offset-2">
              private transfers in Egypt
            </Link>{" "}
            for what that covers.
          </p>
          <p>
            Always check the organiser's official travel instructions for the edition you are
            attending, as desert and Pyramids logistics differ.
          </p>
        </>
      }
      included={included}
      notIncluded={notIncluded}
      bookingSteps={[
        "Tell us which Zamna edition you are interested in and how many people are travelling.",
        "We send confirmed hotels, inclusions and a written quote on WhatsApp.",
        "You approve the written summary and pay only what has been agreed.",
        "We issue your confirmations, airport pickup details and a plan for your stay.",
        "Your concierge stays reachable on WhatsApp for the whole trip.",
      ]}
      faqs={faqs}
      cta={{
        heading: "Let's plan your Zamna Egypt trip",
        body: "Zamna returns to the Pyramids of Giza, 21–24 May 2027. Tell us your dates and group size and we will send confirmed inclusions and a written quote.",
        buttonLabel: "Start planning my trip",
        bookingTitle: "Zamna Egypt",
        bookingSlug: "zamna-giza-10th-anniversary",
        whatsappMessage:
          "Hi Syren — I'd like to plan a trip to Zamna at the Pyramids of Giza, 21–24 May 2027.",
      }}
      related={[
        { href: "/festival-travel-egypt", label: "Festival travel Egypt" },
        { href: "/egypt-festival-travel-guide", label: "Egypt festival travel guide" },
        { href: "/where-to-stay-cairo-giza-festivals", label: "Where to stay for the festival" },
        { href: "/anyma-egypt-2027", label: "Anyma Egypt 2027" },
        { href: "/starlight-festival-egypt", label: "Starlight Festival Egypt" },
        { href: "/is-egypt-safe", label: "Is Egypt safe?" },
        { href: "/transfers", label: "Private transfers" },
        { href: "/experiences", label: "Experiences" },
        { href: "/nile-cruises", label: "Nile cruises" },
      ]}
      eventJsonLd={
        southSinai
          ? eventJsonLd({
              name: "ZAMNA South Sinai",
              description:
                "Zamna's South Sinai edition takes place in Khoroum Valley, near Sharm El-Sheikh, from 20 to 22 November 2026.",
              startDate: "2026-11-20",
              endDate: "2026-11-22",
              path: PATH,
              image: getFestivalImageUrl("zamna-giza-10th-anniversary"),
              venueName: "Khoroum Valley",
              city: "South Sinai",
            })
          : undefined
      }
    />
  );
}
