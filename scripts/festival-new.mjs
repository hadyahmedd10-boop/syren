#!/usr/bin/env node
/**
 * Scaffold a new festival itinerary content folder.
 *
 *   npm run festival:new -- <slug>
 *
 * Copies `content/festival-packages/_template/` to `content/festival-packages/<slug>/`,
 * replacing the `example-event` placeholder with the real slug, and creates the
 * matching `public/images/festival-travel/<slug>/<tier>/` folders (tracked with
 * .gitkeep). Refuses to overwrite an existing folder. No photos are created.
 */
import fs from "node:fs";
import path from "node:path";

const CONTENT_ROOT = path.join(process.cwd(), "content", "festival-packages");
const IMAGES_ROOT = path.join(process.cwd(), "public", "images", "festival-travel");
const TEMPLATE_SLUG = "_template";
const PLACEHOLDER_SLUG = "example-event";
const TIERS = ["essentials", "signature", "full-experience"];

/** Slug must be lowercase letters, numbers and hyphens only (a-z0-9-). */
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function fail(message) {
  console.error(`festival:new — ${message}`);
  process.exit(1);
}

const slug = process.argv[2];
if (!slug) {
  fail("missing <slug>. Usage: npm run festival:new -- <slug>");
}
if (!SLUG_RE.test(slug)) {
  fail(
    `invalid slug "${slug}". Use lowercase letters, numbers and single hyphens ` +
      `(a-z0-9-), e.g. "anyma-pyramids".`
  );
}

const templateDir = path.join(CONTENT_ROOT, TEMPLATE_SLUG);
if (!fs.existsSync(templateDir)) {
  fail(`template folder not found at ${templateDir}`);
}

const destDir = path.join(CONTENT_ROOT, slug);
if (fs.existsSync(destDir)) {
  fail(`refusing to overwrite existing folder ${destDir}`);
}

function writeGitkeep(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const keep = path.join(dir, ".gitkeep");
  if (!fs.existsSync(keep)) fs.writeFileSync(keep, "", "utf-8");
}

// 1. Copy the content template, substituting the placeholder slug.
fs.mkdirSync(destDir, { recursive: true });
for (const entry of fs.readdirSync(templateDir, { withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const src = path.join(templateDir, entry.name);
  const dest = path.join(destDir, entry.name);
  const contents = fs.readFileSync(src, "utf-8").split(PLACEHOLDER_SLUG).join(slug);
  fs.writeFileSync(dest, contents, "utf-8");
}

// 2. Create the public image folders (empty, tracked with .gitkeep).
writeGitkeep(path.join(IMAGES_ROOT, "_shared"));
for (const tier of TIERS) {
  writeGitkeep(path.join(IMAGES_ROOT, slug, tier));
}

console.log(`✓ Scaffolded content/festival-packages/${slug}/`);
console.log(`✓ Scaffolded public/images/festival-travel/${slug}/{${TIERS.join(", ")}}/`);
console.log("Next: fill in package.config.json and the itinerary files, then run `npm run festival:check`.");
