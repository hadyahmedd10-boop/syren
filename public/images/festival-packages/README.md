# Festival package itinerary photos

This folder is managed by the admin itinerary editor at `/admin/packages`. Photos
uploaded there are written here (and committed to the repository), then rendered in
the "What your trip looks like" itinerary on each festival package page.

Do not rename files by hand — the override file (`src/data/itineraryOverrides.json`)
stores each photo's repository path, so manual renames will break the reference.

## Structure

```
public/images/festival-packages/<package-id>/<timestamp>-<random>.<ext>
```

- `<package-id>` is the package id, e.g. `anyma-pyramids-essentials`.
- The filename is generated automatically (`Date.now()` + a random suffix) so two
  photos never collide.
- Ordering is defined by the `images` array order in `src/data/itineraryOverrides.json`.

## Specifications

| Item | Requirement |
| --- | --- |
| Formats | JPG, PNG, WebP or AVIF |
| Max size | 8 MB per photo (enforced on upload) |
| Recommended dimensions | 1600 × 1200 (4:3) or larger — days render at a 4:3 ratio |
| Colour profile | sRGB |
| Content | No text, logos or watermarks |

## How photos are added, reordered and removed

- **Add:** drag files onto a day's drop zone in the editor (multiple files supported).
- **Reorder:** drag a thumbnail onto another position within the same day.
- **Replace:** use the "Replace" button on a thumbnail.
- **Remove:** use the "Remove" button; the file is deleted from the repository when
  you save.
