// Hero Images
import heroHome from "../../public/images/hero/luxury.jpg";
import heroCairo from "../../public/images/hero/cairo.jpg";
import heroLuxorAswan from "../../public/images/hero/luxor-aswan.jpg.jpg";
import heroRedSea from "../../public/images/hero/red-sea.jpg.jpg";
import heroSiwa from "../../public/images/hero/siwa-oasis.jpg.jpg";
import heroAlexandria from "../../public/images/hero/alexandria.jpg.jpg";
import heroHurghada from "../../public/images/hero/hurghada.jpg.jpg";
import heroSharmElSheikh from "../../public/images/hero/sharm-el-sheikh.jpg";
import heroNorthCoast from "../../public/images/hero/north-coast.jpg";
import heroFestivalTravel from "../../public/images/hero/festival-travel-egypt.jpg.jpg";

// Festival Guide Images
import heroFestivalGuide from "../../public/images/guides/egypt-festival-travel-guide.jpg.png";
import heroPyramidsVenues from "../../public/images/guides/music-festivals-pyramids-giza.jpg.png";
import heroWhereToStay from "../../public/images/guides/where-to-stay-cairo-giza-festivals.jpg.png";
import heroPlanFromAbroad from "../../public/images/guides/planning-egypt-festival-trip-from-abroad.jpg.png";

import type { StaticImageData } from "next/image";
// Destination Images
// Temporary fallbacks for missing assets
const destLuxorAswan = heroLuxorAswan;
const destCairo = heroCairo;
const destRedSea = heroRedSea;
const destSiwaOasis = heroSiwa;
const destAlexandria = heroAlexandria;
const destHurghada = heroHurghada;
// New destinations fallback assets (until specific images are provided)
const destSharmElSheikh = heroSharmElSheikh;
const destNorthCoast = heroNorthCoast;

// Experience Images
import expCairo5Day from "../../public/images/experiences/cairo-5-day.jpg";
import exp10DayOdyssey from "../../public/images/experiences/10-day-odyssey.jpg";
import expHoneymoon from "../../public/images/experiences/honeymoon.png";
import expFamily from "../../public/images/experiences/family-adventure.png";
import expExit from "../../public/images/experiences/Exit-at-the-Pyramids.jpg.jpg";
import expNileCruise5Day from "../../public/images/experiences/5-day-nile-cruise.png";
import expChristmasVacation from "../../public/images/experiences/10-day-egypt-christmas-vacation.png";
import expCairoFestivalHurghada from "../../public/images/experiences/exit-cairo-festival-hurghada.jpg.jpg";
import exp4NightsFestival from "../../public/images/experiences/4-nights-exit-festival-experience.jpg";
// import expHotAirBalloon from "../../public/images/experiences/hot-air-balloon-luxor.jpg"; // TODO: Add actual image
const expHotAirBalloon = heroHome; // Fallback until image is added
// import expCairoAfterDark from "../../public/images/experiences/party.jpg"; // File missing, using fallback


export const HERO_IMAGES = {
  home: heroHome,
  cairo: heroCairo,
  northCoast: heroNorthCoast,
  festivalGuide: heroFestivalGuide,
  pyramidsVenues: heroPyramidsVenues,
  whereToStay: heroWhereToStay,
  planFromAbroad: heroPlanFromAbroad,
  festivalTravel: heroFestivalTravel,
} as const;


export const DESTINATION_IMAGES = {
  cairo: destCairo,
  "luxor-aswan": destLuxorAswan,
  "siwa-oasis": destSiwaOasis,
  alexandria: destAlexandria,
  hurghada: destHurghada,
  "sharm-el-sheikh": destSharmElSheikh,
  "north-coast": destNorthCoast,
} as const;

export const EXPERIENCE_IMAGES = {
  "cairo-after-dark": heroHome, // Fallback until image is restored
  "nile-signature": heroHome,
  "5-day-cairo-experience": expCairo5Day,
  "10-day-cairo-nile-red-sea-odyssey": exp10DayOdyssey,
  "10-day-egypt-christmas-vacation": expChristmasVacation,
  "12-day-egyptian-honeymoon-odyssey": expHoneymoon,
  "family-adventure": expFamily,
  "alexandria-coastal-elegance": heroHome,
  "exit-at-the-pyramids": expExit,
  "5-day-nile-cruise": expNileCruise5Day,
  "exit-cairo-festival-hurghada": expCairoFestivalHurghada,
  "exit-festival-pyramids-only": exp4NightsFestival,
  "hot-air-balloon-luxor": expHotAirBalloon,
} as const;

export const EXCURSION_IMAGES = {
  "hurghada-luxor-day-trip": "/images/excursions/Luxor Day Trip/hurghada-luxor-day-trip.jpg",
  "hurghada-cairo-day-trip": "/images/excursions/Cairo Day Trip by Car/hurghada-cairo-day-trip.jpg",
  "hurghada-jeep-safari": "/images/excursions/7-Hour Jeep Safari/hurghada-jeep-safari.jpg",
  "mahmya-island-snorkeling": "/images/excursions/Mahmya Island Snorkeling/mahmya-island-snorkeling.jpg",
  "giftun-island-snorkeling": "/images/excursions/Giftun Island Snorkeling/giftun-island-snorkeling.jpg",
  "paradise-island-snorkeling": "/images/excursions/Paradise Island Snorkeling/paradise-island-snorkeling.jpg",
  "hurghada-quad-bike": "/images/excursions/Hurghada Quad Bike Adventure/hurghada-quad-bike.jpg",
  "cairo-in-a-day-from-hurghada": "/images/excursions/Cairo in a Day (Plane)/cairo-in-a-day-from-hurghada.jpg",
  "nile-maxim-dinner-cruise": "/images/excursions/nile-maxim-dinner-cruise/nile-maxim-dinner-cruise.jpg",
  "cairo-beyond-the-pyramids": "/images/excursions/cairo-beyond-the-pyramids/cairo-beyond-the-pyramids.jpg",
  "tanoura-night-old-cairo": "/images/excursions/tanoura-night-old-cairo/tanoura-night-old-cairo.jpg",
  "cairo-private-photo-session": "/images/excursions/cairo-private-photo-session/cairo-private-photo-session.jpg",
  "hot-air-balloon-luxor": "/images/excursions/Hot Air Balloon Ride over Luxor/hot-air-balloon-luxor.jpg",
} as const;

export const EXCURSION_COVERS = {
  "hurghada-luxor-day-trip": "/images/excursions/Luxor Day Trip/cover.jpg",
  "hurghada-cairo-day-trip": "/images/excursions/Cairo Day Trip by Car/cover.jpg",
  "hurghada-jeep-safari": "/images/excursions/7-Hour Jeep Safari/cover.jpg",
  "mahmya-island-snorkeling": "/images/excursions/Mahmya Island Snorkeling/cover.jpg",
  "giftun-island-snorkeling": "/images/excursions/Giftun Island Snorkeling/cover.jpg",
  "paradise-island-snorkeling": "/images/excursions/Paradise Island Snorkeling/cover.jpg",
  "hurghada-quad-bike": "/images/excursions/Hurghada Quad Bike Adventure/cover.jpg",
  "cairo-in-a-day-from-hurghada": "/images/excursions/Cairo in a Day (Plane)/cover.jpg",
  "nile-maxim-dinner-cruise": "/images/excursions/nile-maxim-dinner-cruise/cover.jpg",
  "cairo-beyond-the-pyramids": "/images/excursions/cairo-beyond-the-pyramids/cover.jpg",
  "tanoura-night-old-cairo": "/images/excursions/tanoura-night-old-cairo/cover.jpg",
  "cairo-private-photo-session": "/images/excursions/cairo-private-photo-session/cover.jpg",
  "hot-air-balloon-luxor": "/images/excursions/Hot Air Balloon Ride over Luxor/cover.jpg",
} as const;

const EVENT_IMAGES_BASE: Record<string, StaticImageData | string> = {
  "zamna-festival": "/images/events/zamna-festival.jpg",
  "zamna-giza": "/images/events/Zamna-giza.jpg",
  "noart-festival": "/images/events/noart-festival.jpg",
  "the-moment-festival": "/images/events/the-moment-festival.jpg",
  "shakira-live-performance": "/images/events/shakira-live-performance.jpg",
  "exit-festival": "/images/experiences/Exit-at-the-Pyramids.jpg.jpg",
  "sandbox-festival": "/images/events/sandbox-festival.jpg",
  "al-tannoura-show": "/images/events/al-tannoura-show.jpeg",
  "andrea-bocelli": "/images/events/andrea-bocelli.webp",
  "beyond-van-gogh": "/images/events/beyond-van-gogh.jpg",
  "adam-port-at-salah-el-din-citadel": "/images/events/adam-port-at-salah-el-din-citadel.png",
  "black-coffee": "/images/events/black-coffee.jpg",
  "solomun": "/images/events/solomun.png",
  "naika": "/images/events/naika.jpg",
  "korolova": "/images/events/korolova.jpg",
  "zamna-south-sinai": "/images/events/zamna-south-sinai.jpg",
  "argy-neworld": "/images/events/argy-neworld.jpg",
  "longines-global-champions-tour-cairo": "/images/events/Longines-Global-Champions-Tour-Cairo.jpg",
  "recap-festival": "/images/events/recap-festival.png",
  "anyma-pyramids": "/images/events/anyma-pyramids.jpg",
  "anyma-egypt-2027": "/images/events/anyma-egypt-2027.jpg.jpg",
  "starlight-festival-2027": "/images/events/starlight-festival-2027.jpg.jpg",
};

export const EVENT_IMAGES: Record<string, StaticImageData | string> = new Proxy(EVENT_IMAGES_BASE, {
  get(target, prop: string | symbol) {
    const key = typeof prop === "string" ? prop : String(prop);
    return key in target ? (target as Record<string, StaticImageData | string>)[key] : "/images/hero/luxury.jpg";
  },
}) as Record<string, StaticImageData | string>;

export const images = {
  hero: HERO_IMAGES,
  destinations: DESTINATION_IMAGES,
  experiences: EXPERIENCE_IMAGES,
  excursions: EXCURSION_IMAGES,
  excursionCovers: EXCURSION_COVERS,
  events: EVENT_IMAGES,
} as const;
