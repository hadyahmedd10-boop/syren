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
      summary="Zamna's 10th Anniversary returns to the Pyramids of Giza — 21–23 May 2027. We handle the rest."
      packagesEventSlug="zamna-giza-10th-anniversary"
      packagesHeading="Zamna travel packages"
      packagesIntro="Three ways to do Zamna. Pick yours — everything is confirmed in writing before you pay."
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
