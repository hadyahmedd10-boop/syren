import type { Metadata } from "next";
import ExitFestivalContent from "./ExitFestivalContent";

export const revalidate = 3600;
export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: "Exit Festival Egypt 2026 — Travel Package",
  description:
    "Syren's curated Exit Festival Egypt package. 10 nights — Old Cairo, 4 nights at Exit by the Pyramids of Giza, Red Sea Hurghada. October 6-15, 2026.",
  alternates: { canonical: "/exit-festival-egypt" },
  openGraph: {
    title: "Exit Festival Egypt 2026 — Travel Package",
    description:
      "Syren's curated Exit Festival Egypt package. 10 nights — Old Cairo, 4 nights at Exit by the Pyramids of Giza, Red Sea Hurghada. October 6-15, 2026.",
    url: "https://www.syrentravel.com/exit-festival-egypt",
    images: [
      {
        url: "/images/experiences/Exit-at-the-Pyramids.jpg.jpg",
        width: 1200,
        height: 630,
        alt: "Exit Festival Egypt 2026 — Syren Travel Package",
      },
    ],
  },
};

export default function ExitFestivalEgyptPage() {
  return <ExitFestivalContent />;
}
