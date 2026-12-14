# Guide hero images

These are the recommended hero images for the festival guide landing pages. Drop the
files in this folder using the exact filenames below, then point the page's
`backgroundImage` at them (see the "Wiring" note). Until an image exists, each page
falls back to the existing site hero so **no broken image paths are ever shipped**.

## Required assets

| Filename | Page | Suggested shot | Dimensions | Format |
| --- | --- | --- | --- | --- |
| `egypt-festival-travel-guide.jpg` | `/egypt-festival-travel-guide` | Wide, cinematic night shot of a Pyramids festival crowd with the Pyramids lit in the background | 2400 × 1350 (16:9) | JPG, progressive, sRGB |
| `music-festivals-pyramids-giza.jpg` | `/music-festivals-pyramids-giza` | The Great Pyramids of Giza at dusk / blue hour, dramatic sky, minimal crowd | 2400 × 1350 (16:9) | JPG, progressive, sRGB |
| `where-to-stay-cairo-giza-festivals.jpg` | `/where-to-stay-cairo-giza-festivals` | Editorial cityscape: Giza / Nile skyline at golden hour, hotels in frame | 2400 × 1350 (16:9) | JPG, progressive, sRGB |
| `planning-egypt-festival-trip-from-abroad.jpg` | `/planning-egypt-festival-trip-from-abroad` | Arrival mood: Cairo airport-to-city feel, or a traveller overlooking Giza | 2400 × 1350 (16:9) | JPG, progressive, sRGB |

## Rules

- **No stock clichés.** Avoid generic desert-camel or globe/airplane clichés. Image should
  feel cinematic and editorial, matching the existing brand.
- **No text, logos or watermarks** baked into the image.
- Keep the subject in the **centre third** — the hero applies a dark gradient overlay
  (`.hero-overlay`) top and bottom for legibility, and the title sits centre.
- Keep file size **under ~350 KB** where possible; the hero uses `next/image` with
  `priority`, so it should be the LCP element.
- Provide an accurate `altText` on the page when wiring the image.

## Wiring

1. Add the import to `src/lib/images.ts` (e.g. `heroFestivalGuide`) and expose it in
   `HERO_IMAGES`.
2. Set `backgroundImage={HERO_IMAGES.festivalGuide.src}` on the relevant page.
