# Festival travel itinerary photos

Day photos for the "What your trip looks like" itinerary on each festival travel page.
Files are referenced by the `image` field of a day in
`content/festival-packages/<event-slug>/<tier>.itinerary.json`.

## Structure

```
public/images/festival-travel/<event-slug>/<tier>/<day-id>.jpg
public/images/festival-travel/_shared/<filename>
```

- `<event-slug>` is the content folder name, e.g. `anyma-pyramids`, `zamna-giza-2027`,
  `starlight-festival-2027`.
- `<tier>` is one of `essentials`, `signature`, `full-experience`.
- `<day-id>` is the day's `id` from the itinerary file (e.g. `show-night-01.jpg`,
  `day-01-arrival.jpg`, `departure.jpg`).
- Cross-event photos that several events can reuse live in `_shared/`.

Each event's content folder has its own `README.md` listing every expected filename.

## Specifications

| Item | Requirement |
| --- | --- |
| Format | JPG (progressive, sRGB) |
| Dimensions | 1600 × 1000 |
| Max size | Under 250 KB per photo |
| Content | No text, logos or watermarks |
| Colour | Match the existing cinematic, editorial brand; no stock desert-camel clichés |

## Notes

- Empty per-event folders are tracked with `.gitkeep` files so the structure ships
  before the photos do.
- **Missing images are warnings only.** The `festival:check` script reports missing
  files and still exits `0`; the page falls back to its own hero imagery until a photo
  is dropped in.
- Add photos with the exact filenames listed in each event's `README.md`. Do not rename
  them — the itinerary `image` field points at the filename.
