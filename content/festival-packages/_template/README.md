# Itinerary content template

Copy this folder to `content/festival-packages/<event-slug>/` to add hand-written
itinerary content for a festival. The fastest way is:

```bash
npm run festival:new -- <event-slug>
```

The scaffolder copies this folder and replaces every `example-event` placeholder with
the real slug. It does **not** overwrite an existing folder.

## Files

| File | Purpose |
| --- | --- |
| `package.config.json` | Event config: verified show dates, stay window, nights, enabled tiers, official links, region. |
| `essentials.itinerary.json` | Day-by-day itinerary for the Essentials tier. |
| `signature.itinerary.json` | Day-by-day itinerary for the Signature tier (adds the Pyramids day). |
| `full-experience.json` | Inspiration links shown on the Full Experience tier. |

## Rules

- Never write prices, hotel names or flight times. Use `"Price on request"`.
- `verifiedShowDates` must be ISO dates (`YYYY-MM-DD`) confirmed against an official source.
- `image` is the filename only (e.g. `show-night-01.jpg`), relative to
  `public/images/festival-travel/<event-slug>/<tier>/`.

## Expected images

Photos live under `public/images/festival-travel/example-event/<tier>/<filename>`.
Missing files are warnings only. See `public/images/festival-travel/README.md`.

### `essentials/`

| Filename | Day |
| --- | --- |
| `day-01-arrival.jpg` | Arrival |
| `day-02-free-day.jpg` | Free day in Cairo |
| `show-night-01.jpg` | Show night |
| `departure.jpg` | Departure |

### `signature/`

| Filename | Day |
| --- | --- |
| `day-01-arrival.jpg` | Arrival |
| `day-02-pyramids.jpg` | Pyramids and Sphinx |
| `show-night-01.jpg` | Show night |
| `departure.jpg` | Departure |
