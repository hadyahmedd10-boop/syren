import type { Metadata } from "next";
import Link from "next/link";
import FestivalLanding from "@/components/sections/festival/FestivalLanding";
import ShowDateSelector from "@/components/sections/festival/ShowDateSelector";
import { getFestivalImage, getFestivalImageUrl, getOfficialEventUrl } from "@/lib/festivalMeta";
import { GIZA_VENUE, SITE_URL, eventJsonLd } from "@/lib/festivalSeo";
import { features } from "@/config/features";
import { events } from "@/data/events";

const PATH = "/anyma-egypt-2027";
const TITLE = "Anyma Egypt 2027 Packages: Hotel and Transfers | Syren";
const DESCRIPTION =
  "Anyma at the Pyramids of Giza, 19 and 26 March 2027. Packages with a hotel with breakfast and private airport and concert transfers. Request a quote.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    type: "website",
    images: [{ url: getFestivalImageUrl("anyma-pyramids") }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [getFestivalImageUrl("anyma-pyramids")],
  },
};

const event = events.find((e) => e.slug === "anyma-pyramids");
const officialEventUrl = getOfficialEventUrl("anyma-pyramids");

export default function AnymaEgypt2027Page() {
  return (
    <FestivalLanding
      path={PATH}
      heroImage={getFestivalImage("anyma-pyramids")}
      heroEyebrow="Festival Travel"
      h1="Anyma Egypt 2027"
      heroSubtitle="ÆDEN MILLENNIUM at the Great Pyramids of Giza — 19 & 26 March 2027"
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
      summary="ANYMA returns to the Great Pyramids of Giza for two nights of his ÆDEN MILLENNIUM show on 19 and 26 March 2027, with electronic music pioneer Jean-Michel Jarre. Syren builds travel packages around each show date, covering Giza stays, private transfers and a WhatsApp concierge throughout your trip."
      keyFacts={[
        { label: "Shows", value: "19 & 26 March 2027 — two nights (verified)" },
        { label: "Venue", value: "Great Pyramids of Giza, Giza" },
        { label: "Lineup", value: "ANYMA, with Jean-Michel Jarre — more acts to be announced" },
        ...(officialEventUrl
          ? [
              {
                label: "Official event page",
                value: "anyma.com",
                href: officialEventUrl,
              },
            ]
          : []),
        { label: "Syren stay windows", value: "17 or 24 March arrivals — 3 nights with Essentials and Signature" },
      ]}
      showDateSelector={
        <ShowDateSelector
          eventTitle="Anyma — ÆDEN MILLENNIUM"
          eventSlug="anyma-pyramids"
          page={PATH}
          heading="19 or 26 March?"
          body="Anyma plays two nights at the Pyramids of Giza, 19 and 26 March 2027. Choose the show date you want and we will build your hotel, private transfers and full itinerary around it."
          dates={[
            { value: "2027-03-19", label: "19 March 2027" },
            { value: "2027-03-26", label: "26 March 2027" },
          ]}
        />
      }
      packagesEventSlug="anyma-pyramids"
      packagesHeading="Anyma travel packages"
      packagesIntro="Three tiers built around one show date. Essentials covers your hotel with breakfast, airport and concert transfers and a 24/7 concierge; Signature adds a guided Pyramids of Giza day with a licensed Egyptologist; and Egypt, the full experience is built around you. Choose your show date and we confirm hotel, transfers and inclusions in writing before any payment."
      whereToStay={
        <>
          <p>
            The venue sits on the Giza Plateau, so Giza is the natural base — you are minutes from
            the Pyramids and the show gates, and you avoid crossing the city on the night.
          </p>
          <p>
            If you would rather be in the middle of Cairo's restaurant and bar scene, look at
            Zamalek and Downtown Cairo, roughly 30 to 45 minutes away outside peak traffic.
            Heliopolis and Nasr City sit closer to the airport and suit short trips.
          </p>
          <p>
            We arrange 3 to 5 star hotels, matched to your preference: Pyramids-view properties sit
            at the top of the range, with comfortable options in Giza and central Cairo below them.
            We quote specific hotels once we know your dates and standard, rather than publishing
            names we have not confirmed for these dates.
          </p>
        </>
      }
      howToGetThere={
        <>
          <p>
            Fly into Cairo International Airport (CAI). From there, a private transfer to your Giza
            hotel takes roughly 45 to 90 minutes depending on traffic and time of day.
          </p>
          <p>
            We arrange private airport pickups and hotel-to-venue transfers as standard for festival
            guests. See{" "}
            <Link href="/transfers" className="text-accent-gold-ink underline underline-offset-2">
              private transfers in Egypt
            </Link>{" "}
            for what that covers.
          </p>
          <p>
            Always check the organiser's official travel instructions and any published gate-opening
            times before you travel, as these can change closer to the show.
          </p>
        </>
      }
      bookingSteps={[
        "Tell us which show date and package tier you want, and how many people are travelling.",
        "We come back on WhatsApp with the specific hotel, room type and confirmed inclusions for your dates.",
        "You approve the written summary and pay only what has been agreed — nothing is charged before that.",
        "We issue your confirmations, airport pickup details and a day-by-day plan for your stay.",
        "Your concierge stays reachable on WhatsApp for the whole trip, including on show day.",
      ]}
      cta={{
        heading: "Let's plan your Anyma Egypt trip",
        body: "Tell us your show date and group size and we will send confirmed inclusions and a written quote for your dates.",
        buttonLabel: "Start planning my trip",
        bookingTitle: "Anyma Egypt 2027",
        bookingSlug: "anyma-pyramids",
        whatsappMessage:
          "Hi Syren — I'd like to plan a trip to Anyma at the Pyramids, 19 & 26 March 2027.",
      }}
      related={[
        { href: "/events/anyma-pyramids", label: "Anyma Pyramids event details" },
        ...(features.socialEscape
          ? [{ href: "/social-escape", label: "The Social Escape — solo & couples" }]
          : []),
        { href: "/festival-travel-egypt", label: "Festival travel Egypt" },
        { href: "/egypt-festival-travel-guide", label: "Egypt festival travel guide" },
        { href: "/where-to-stay-cairo-giza-festivals", label: "Where to stay for the festival" },
        { href: "/zamna-egypt-travel", label: "Zamna Egypt travel" },
        { href: "/starlight-festival-egypt", label: "Starlight Festival Egypt" },
        { href: "/is-egypt-safe", label: "Is Egypt safe?" },
        { href: "/transfers", label: "Private transfers" },
        { href: "/experiences", label: "Experiences" },
        { href: "/nile-cruises", label: "Nile cruises" },
      ]}
      eventJsonLd={eventJsonLd({
        name: "ANYMA — ÆDEN MILLENNIUM",
        description:
          "ANYMA performs ÆDEN MILLENNIUM at the Great Pyramids of Giza on 19 and 26 March 2027, with Jean-Michel Jarre.",
        startDate: "2027-03-19",
        endDate: "2027-03-26",
        path: PATH,
        image: getFestivalImageUrl("anyma-pyramids"),
        venueName: GIZA_VENUE.name,
        city: GIZA_VENUE.locality,
      })}
    />
  );
}
