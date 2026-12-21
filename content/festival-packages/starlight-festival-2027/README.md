# Starlight Festival — itinerary content

Content for `/starlight-festival-egypt` (event slug `starlight-festival-2027`). Itinerary
days are rendered in the "What your trip looks like" section; the full-experience file
lists inspiration links for the bespoke tier.

## Files

| File | Purpose |
| --- | --- |
| `package.config.json` | Event config: verified show dates, stay window, nights, enabled tiers, official links, region. |
| `essentials.itinerary.json` | Day-by-day itinerary for the Essentials tier. |
| `signature.itinerary.json` | Day-by-day itinerary for the Signature tier (adds the Pyramids day). |
| `full-experience.json` | Inspiration links shown on the Full Experience tier. |

## Expected images

Photos live under `public/images/festival-travel/starlight-festival-2027/<tier>/<filename>`.
Every file below is referenced by a day's `image` field. Missing files are warnings
only — the site falls back to its own hero imagery. See
`public/images/festival-travel/README.md` for the format and size rules.

### `essentials/`

| Filename | Day |
| --- | --- |
| `day-01-arrival.jpg` | Arrival |
| `show-night-01.jpg` | Show night 1 |
| `show-night-02.jpg` | Show night 2 |
| `rest-day.jpg` | Rest and recover |
| `departure.jpg` | Departure |

### `signature/`

| Filename | Day |
| --- | --- |
| `day-01-arrival.jpg` | Arrival |
| `show-night-01.jpg` | Show night 1 |
| `show-night-02.jpg` | Show night 2 |
| `day-04-pyramids.jpg` | Pyramids and Sphinx |
| `departure.jpg` | Departure |

### `full-experience/`

No day images; the Full Experience tier is designed around the guest and shows only
inspiration links.
