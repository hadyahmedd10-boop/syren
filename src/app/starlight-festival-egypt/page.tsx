import type { Metadata } from "next";
import Link from "next/link";
import FestivalLanding from "@/components/sections/festival/FestivalLanding";
import { getFestivalImage, getFestivalImageUrl } from "@/lib/festivalMeta";
import { GIZA_VENUE, SITE_URL, eventJsonLd } from "@/lib/festivalSeo";
import { events } from "@/data/events";

const PATH = "/starlight-festival-egypt";
const TITLE = "Starlight Festival 2027 Travel Packages from USD 650 | Syren";
const DESCRIPTION =
  "Hotel, private transfers and a concierge for Starlight Festival at the Pyramids. Essentials from USD 650, Signature from USD 850. Confirmed in writing before payment.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    type: "website",
    images: [{ url: getFestivalImageUrl("starlight-festival-2027") }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [getFestivalImageUrl("starlight-festival-2027")],
  },
};

const event = events.find((e) => e.slug === "starlight-festival-2027");

export default function StarlightFestivalEgyptPage() {
  return (
    <FestivalLanding
      path={PATH}
      heroImage={getFestivalImage("starlight-festival-2027")}
      heroEyebrow="Festival Travel"
      h1="Starlight Festival Egypt"
      heroSubtitle="Two nights at the Great Pyramids of Giza — 5 & 6 November 2027"
      heroActions={
        <>
          <Link href="#packages" className="syren-btn">
            View travel packages
          </Link>
          {event && (
            <Link href={`/events/${event.slug}`} className="syren-btn-secondary">
              Event details
            </Link>
          )}
        </>
      }
      summary="Starlight Festival brings two nights of electronic music to the Great Pyramids of Giza on 5 and 6 November 2027. Syren arranges travel packages around the festival, with Giza stays, private airport and venue transfers and a WhatsApp concierge, so you can plan the trip without chasing separate bookings."
      keyFacts={[
        { label: "Dates", value: "5–6 November 2027 — two nights" },
        { label: "Venue", value: "Great Pyramids of Giza, Giza" },
        { label: "Lineup", value: "To be announced by the organisers" },
        { label: "Syren packages", value: "Four nights — 4 to 8 November 2027" },
      ]}
      packagesEventSlug="starlight-festival-2027"
      packagesHeading="Starlight Festival travel packages"
      packagesIntro="Our Starlight packages run four nights, arriving 4 November and departing 8 November 2027, covering both show nights. Choose the package that fits how you want to travel and we will send confirmed inclusions and a written quote for your dates."
      whereToStay={
        <>
          <p>
            Giza is the closest base to the venue, which matters on a two-night festival — you are
            near the Pyramids and the show gates and can avoid a long cross-city drive after the
            last set.
          </p>
          <p>
            Central Cairo districts such as Zamalek, Downtown and Garden City offer more dining and
            nightlife, roughly 30 to 45 minutes from Giza outside peak traffic. Heliopolis works well
            for short trips because it is close to the airport.
          </p>
          <p>
            November is a popular time in Cairo, so the best-value rooms near Giza go early. We quote
            specific hotels once we know your dates and standard rather than publishing names we have
            not confirmed for the festival period.
          </p>
        </>
      }
      howToGetThere={
        <>
          <p>
            Cairo International Airport (CAI) is the arrival point. Expect roughly 45 to 90 minutes
            by private transfer to Giza, depending on traffic and time of day.
          </p>
          <p>
            We arrange private airport pickups and hotel-to-venue transfers for festival guests. See{" "}
            <Link href="/transfers" className="text-accent-gold-ink underline underline-offset-2">
              private transfers in Egypt
            </Link>{" "}
            for what that covers.
          </p>
          <p>
            Always check the organiser's official travel instructions and gate times before you
            travel, as festival logistics can change closer to the date.
          </p>
        </>
      }
      bookingSteps={[
        "Tell us how many people are travelling and which nights of the festival you want to attend.",
        "We confirm the available hotels and inclusions for the 4 to 8 November 2027 dates on WhatsApp.",
        "You approve the written summary, and nothing is charged until you do.",
        "We send your confirmations, airport pickup details and a plan for your time in Giza.",
        "Your concierge stays reachable on WhatsApp throughout the festival weekend.",
      ]}
      cta={{
        heading: "Let's plan your Starlight Festival trip",
        body: "Tell us which nights you want and how many people are travelling, and we will send confirmed inclusions and a written quote for your dates.",
        buttonLabel: "Start planning my trip",
        bookingTitle: "Starlight Festival Egypt 2027",
        bookingSlug: "starlight-festival-2027",
        whatsappMessage:
          "Hi Syren — I'd like to plan a trip to Starlight Festival at the Pyramids, 5–6 November 2027.",
      }}
      related={[
        { href: "/festival-travel-egypt", label: "Festival travel Egypt" },
        { href: "/egypt-festival-travel-guide", label: "Egypt festival travel guide" },
        { href: "/where-to-stay-cairo-giza-festivals", label: "Where to stay for the festival" },
        { href: "/anyma-egypt-2027", label: "Anyma Egypt 2027" },
        { href: "/zamna-egypt-travel", label: "Zamna Egypt travel" },
        { href: "/is-egypt-safe", label: "Is Egypt safe?" },
        { href: "/transfers", label: "Private transfers" },
        { href: "/experiences", label: "Experiences" },
        { href: "/nile-cruises", label: "Nile cruises" },
      ]}
      eventJsonLd={eventJsonLd({
        name: "Starlight Festival",
        description:
          "Starlight Festival takes place at the Great Pyramids of Giza on 5 and 6 November 2027.",
        startDate: "2027-11-05",
        endDate: "2027-11-06",
        path: PATH,
        image: getFestivalImageUrl("starlight-festival-2027"),
        venueName: GIZA_VENUE.name,
        city: GIZA_VENUE.locality,
      })}
    />
  );
}
