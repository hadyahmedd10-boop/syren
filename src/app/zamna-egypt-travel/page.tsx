import type { Metadata } from "next";
import Link from "next/link";
import FestivalLanding from "@/components/sections/festival/FestivalLanding";
import { getFestivalImage, getFestivalImageUrl } from "@/lib/festivalMeta";
import { GIZA_VENUE, SITE_URL, eventJsonLd } from "@/lib/festivalSeo";
import { events } from "@/data/events";

const PATH = "/zamna-egypt-travel";
const TITLE = "Zamna Egypt 2027 Travel Packages from USD 650 | Syren";
const DESCRIPTION =
  "Hotel, private transfers and a 24/7 concierge for Zamna at the Pyramids. Essentials from USD 650, Signature from USD 850. Confirmed in writing before payment.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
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

const event = events.find((e) => e.slug === "zamna-giza-10th-anniversary");

export default function ZamnaEgyptTravelPage() {
  return (
    <FestivalLanding
      path={PATH}
      heroImage={getFestivalImage("zamna-giza-10th-anniversary")}
      heroEyebrow="Festival Travel"
      h1="Zamna Egypt Travel"
      heroSubtitle="Zamna returns to the Pyramids of Giza — 21–23 May 2027"
      heroActions={
        <>
          <Link href="#packages" className="syren-btn">
            Start planning my trip
          </Link>
          {event && (
            <Link href={`/events/${event.slug}`} className="syren-btn-secondary">
              Event details
            </Link>
          )}
        </>
      }
      summary="Zamna has become one of Egypt's flagship electronic music brands, debuting at the Giza Plateau in April 2025 and returning to Giza in April 2026. The 10th Anniversary World Tour returns to the Pyramids of Giza on 21–23 May 2027. Syren arranges hotels, private transfers and concierge support around the confirmed show dates, with optional Cairo and Giza days around it."
      keyFacts={[
        { label: "Show dates", value: "21–23 May 2027, Pyramids of Giza (verified)" },
        { label: "Suggested stay", value: "20–26 May 2027 — six nights" },
        { label: "Edition", value: "Zamna 10th Anniversary World Tour" },
        { label: "Packages", value: "Essentials, Signature — price on request" },
      ]}
      packagesEventSlug="zamna-giza-10th-anniversary"
      packagesHeading="Zamna travel packages"
      packagesIntro="Zamna returns to the Pyramids of Giza on 21–23 May 2027. Our packages run six nights, arriving 20 May and departing 26 May. Choose the package that fits how you want to travel and we will send confirmed inclusions and a written quote for your dates."
      extraSections={
        <div className="space-y-6">
          <div className="rounded-2xl border border-accent-gold/40 bg-accent-gold/5 p-6">
            <h2 className="font-serif text-2xl text-text-primary">
              Zamna Giza: 21–23 May 2027
            </h2>
            <p className="mt-3 leading-relaxed text-text-secondary">
              Zamna&apos;s 10th Anniversary World Tour returns to the Pyramids of Giza. The confirmed
              show dates are 21–23 May 2027. We arrange hotels and private transfers around them, and can add
              the Pyramids, the Grand Egyptian Museum and Old Cairo alongside.
            </p>
            <Link href="#packages" className="syren-btn mt-5">
              Start planning my trip
            </Link>
          </div>

          <div className="rounded-2xl border border-accent-gold/40 bg-accent-gold/5 p-6">
            <h2 className="font-serif text-2xl text-text-primary">Optional Cairo and Giza days</h2>
            <p className="mt-3 leading-relaxed text-text-secondary">
              The show nights are 21–23 May 2027. Many guests keep 24–25 May 2027 free for
              Cairo and Giza, and we arrange those days as optional additions rather than show nights:
              the Grand Egyptian Museum, the Pyramids of Giza and the Sphinx, Saqqara, Old Cairo and a
              Khan el-Khalili evening, all as optional add-ons to your stay.
            </p>
            <Link href="#packages" className="syren-btn-secondary mt-5">
              See the packages
            </Link>
          </div>

          <div className="rounded-2xl border border-border bg-surface/40 p-6">
            <h2 className="font-serif text-2xl text-text-primary">Past editions</h2>
            <div className="mt-4 space-y-5">
              <div className="border-b border-border pb-5">
                <h3 className="font-medium text-text-primary">April 2025 — Giza Plateau debut</h3>
                <p className="mt-1 text-sm leading-relaxed text-text-secondary">
                  Zamna&apos;s first Egyptian edition brought electronic music to the Great Pyramids of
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
                  Zamna moved to Khoroum Valley in South Sinai for a three-day desert edition, 20–22
                  November 2026, near Sharm El-Sheikh. This edition has now ended.
                </p>
              </div>
            </div>
          </div>
        </div>
      }
      whereToStay={
        <>
          <p>
            Giza is the closest base to the venue. Central Cairo districts such as Zamalek, Downtown
            and Garden City offer more restaurants and nightlife, roughly 30 to 45 minutes from Giza
            outside peak traffic.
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
            Fly into Cairo International Airport (CAI), then transfer to Giza — roughly 45 to 90
            minutes depending on traffic.
          </p>
          <p>
            We arrange private airport pickups and hotel-to-venue transfers for festival guests. See{" "}
            <Link href="/transfers" className="text-accent-gold-ink underline underline-offset-2">
              private transfers in Egypt
            </Link>{" "}
            for what that covers.
          </p>
          <p>
            Always check the organiser&apos;s official travel instructions for the edition you are
            attending, as gate times and access routes can change closer to the event.
          </p>
        </>
      }
      bookingSteps={[
        "Tell us how many people are travelling and any dates you have in mind.",
        "We send confirmed hotels, inclusions and a written quote on WhatsApp.",
        "You approve the written summary and pay only what has been agreed.",
        "We issue your confirmations, airport pickup details and a plan for your stay.",
        "Your concierge stays reachable on WhatsApp for the whole trip.",
      ]}
      cta={{
        heading: "Let's plan your Zamna Egypt trip",
        body: "Zamna returns to the Pyramids of Giza on 21–23 May 2027. Tell us your dates and group size and we will send confirmed inclusions and a written quote.",
        buttonLabel: "Start planning my trip",
        bookingTitle: "Zamna Egypt",
        bookingSlug: "zamna-giza-10th-anniversary",
        whatsappMessage:
          "Hi Syren — I'd like to plan a trip to Zamna at the Pyramids of Giza, 21–23 May 2027.",
      }}
      related={[
        { href: "/festival-travel-egypt", label: "Festival travel Egypt" },
        { href: "/pyramids-events", label: "Events by the Pyramids" },
        { href: "/egypt-festival-travel-guide", label: "Egypt festival travel guide" },
        { href: "/where-to-stay-cairo-giza-festivals", label: "Where to stay for the festival" },
        { href: "/anyma-egypt-2027", label: "Anyma Egypt 2027" },
        { href: "/starlight-festival-egypt", label: "Starlight Festival Egypt" },
        { href: "/is-egypt-safe", label: "Is Egypt safe?" },
        { href: "/transfers", label: "Private transfers" },
        { href: "/experiences", label: "Experiences" },
        { href: "/nile-cruises", label: "Nile cruises" },
      ]}
      eventJsonLd={eventJsonLd({
        name: "ZAMNA Giza — 10th Anniversary World Tour",
        description:
          "Zamna's 10th Anniversary World Tour returns to the Pyramids of Giza on 21–23 May 2027.",
        startDate: "2027-05-21",
        endDate: "2027-05-23",
        path: PATH,
        image: getFestivalImageUrl("zamna-giza-10th-anniversary"),
        venueName: GIZA_VENUE.name,
        city: GIZA_VENUE.locality,
      })}
    />
  );
}
