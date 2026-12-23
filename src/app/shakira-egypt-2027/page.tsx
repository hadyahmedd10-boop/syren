import type { Metadata } from "next";
import Link from "next/link";
import FestivalLanding from "@/components/sections/festival/FestivalLanding";
import { getFestivalImage, getFestivalImageUrl } from "@/lib/festivalMeta";
import { GIZA_VENUE, SITE_URL, eventJsonLd } from "@/lib/festivalSeo";
import { features } from "@/config/features";
import { events } from "@/data/events";

const PATH = "/shakira-egypt-2027";
const TITLE = "Shakira Egypt 2027 Travel Packages from USD 650 | Syren";
const DESCRIPTION =
  "Hotel, private transfers and a 24/7 concierge for Shakira at the Pyramids. Essentials from USD 650, Signature from USD 850. Confirmed in writing before payment.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    type: "website",
    images: [{ url: getFestivalImageUrl("shakira-live-performance") }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [getFestivalImageUrl("shakira-live-performance")],
  },
};

const event = events.find((e) => e.slug === "shakira-live-performance");

export default function ShakiraEgypt2027Page() {
  return (
    <FestivalLanding
      path={PATH}
      heroImage={getFestivalImage("shakira-live-performance")}
      heroEyebrow="Festival Travel"
      h1="Shakira Egypt 2027"
      heroSubtitle="Shakira live at the Great Pyramids of Giza — 2 April 2027"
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
      summary="Shakira brings a live performance to the Great Pyramids of Giza on 2 April 2027. Syren builds travel packages around the show, covering Giza stays, private airport and concert transfers and a WhatsApp concierge throughout your trip."
      keyFacts={[
        { label: "Date", value: "2 April 2027 — as shown on Syren's event card" },
        { label: "Venue", value: "Great Pyramids of Giza, Giza" },
        { label: "Lineup", value: "Shakira, with an opening act" },
        { label: "Packages", value: "Essentials from USD 650, Signature from USD 850 per person" },
      ]}
      packagesEventSlug="shakira-live-performance"
      packagesHeading="Shakira travel packages"
      packagesIntro="Three tiers built around the show night. Essentials covers your hotel with breakfast, airport and concert transfers and a 24/7 concierge; Signature adds a guided Pyramids of Giza day with a licensed Egyptologist; and Egypt, the full experience is built around you. We confirm hotel, transfers and inclusions in writing before any payment."
      whereToStay={
        <>
          <p>
            The venue sits on the Giza Plateau, so Giza is the natural base — you are minutes from
            the Pyramids and the show gates and avoid crossing the city on the night.
          </p>
          <p>
            If you would rather be in the middle of Cairo&apos;s restaurant and bar scene, look at
            Zamalek and Downtown Cairo, roughly 30 to 45 minutes away outside peak traffic.
          </p>
          <p>
            We arrange 3 to 5 star hotels, matched to your preference, and quote specific hotels once
            we know your dates and standard rather than publishing names we have not confirmed.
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
            We arrange private airport pickups and hotel-to-venue transfers as standard for concert
            guests. See{" "}
            <Link href="/transfers" className="text-accent-gold-ink underline underline-offset-2">
              private transfers in Egypt
            </Link>{" "}
            for what that covers.
          </p>
          <p>
            Always check the organiser&apos;s official travel instructions before you travel, as gate
            times and access routes can change closer to the show.
          </p>
        </>
      }
      bookingSteps={[
        "Tell us how many people are travelling and any dates you have in mind.",
        "We come back on WhatsApp with the specific hotel, room type and confirmed inclusions for your dates.",
        "You approve the written summary and pay only what has been agreed — nothing is charged before that.",
        "We issue your confirmations, airport pickup details and a plan for your stay.",
        "Your concierge stays reachable on WhatsApp for the whole trip, including on show day.",
      ]}
      cta={{
        heading: "Let's plan your Shakira Egypt trip",
        body: "Tell us your group size and any dates you have in mind and we will send confirmed inclusions and a written quote for your trip.",
        buttonLabel: "Start planning my trip",
        bookingTitle: "Shakira Egypt 2027",
        bookingSlug: "shakira-live-performance",
        whatsappMessage:
          "Hi Syren — I'd like to plan a trip to Shakira at the Pyramids, 2 April 2027.",
      }}
      related={[
        { href: "/events/shakira-live-performance", label: "Shakira event details" },
        ...(features.socialEscape
          ? [
              {
                href: "/social-escape/shakira-live-performance",
                label: "The Social Escape — solo & couples",
              },
            ]
          : []),
        { href: "/festival-travel-egypt", label: "Festival travel Egypt" },
        { href: "/anyma-egypt-2027", label: "Anyma Egypt 2027" },
        { href: "/zamna-egypt-travel", label: "Zamna Egypt travel" },
        { href: "/starlight-festival-egypt", label: "Starlight Festival Egypt" },
        { href: "/is-egypt-safe", label: "Is Egypt safe?" },
        { href: "/transfers", label: "Private transfers" },
      ]}
      eventJsonLd={eventJsonLd({
        name: "Shakira Live Performance",
        description:
          "Shakira performs a live show at the Great Pyramids of Giza on 2 April 2027.",
        startDate: "2027-04-02",
        endDate: "2027-04-02",
        path: PATH,
        image: getFestivalImageUrl("shakira-live-performance"),
        venueName: GIZA_VENUE.name,
        city: GIZA_VENUE.locality,
      })}
    />
  );
}
