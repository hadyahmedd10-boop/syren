// SEO audit for syrentravel.com.
//
// The URL list is read from the site's own /sitemap.xml (never hard-coded), so
// every indexable page is covered. Fails (exit code 1) on any of the following,
// across every audited page:
//   - a <title> that does not contain the brand exactly once (duplicate brand)
//   - a <title> longer than 60 characters
//   - a meta description outside 140–155 characters
//   - a missing or wrong canonical
//   - an <h1> count other than 1
//   - a JSON-LD block that does not parse
//   - an Offer with no real price
//   - a rendered "From" price / deposit line when the package price is null
//   - a rendered package item that is confirmed: false in the data
//   - an unencoded space inside a wa.me link
//   - a broken internal link
//
// Usage:
//   1. npm run build
//   2. npm run start            (or) npm run dev
//   3. node scripts/audit-seo.mjs
//
// Override the target with AUDIT_BASE_URL (default http://localhost:3000).

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const BASE = process.env.AUDIT_BASE_URL || "http://localhost:3000";
const SITE_URL = "https://www.syrentravel.com";

/** Festival pages -> the festivalPackages eventSlug rendered on them. */
const PAGE_EVENT_SLUG = {
  "/anyma-egypt-2027": "anyma-pyramids",
  "/starlight-festival-egypt": "starlight-festival-2027",
  "/zamna-egypt-travel": "zamna-giza-10th-anniversary",
  "/events/anyma-pyramids": "anyma-pyramids",
  "/events/starlight-festival-2027": "starlight-festival-2027",
  "/events/zamna-giza-10th-anniversary": "zamna-giza-10th-anniversary",
};

/**
 * Pages that render a festival packages block (bespoke landings, event pages,
 * the hub and its generated package pages). The generated packages apply to
 * these surfaces only, so unrelated pages that happen to use id="packages"
 * (e.g. /egypt-holiday-packages) are not asserted against them.
 */
function isPackageSurface(path) {
  return Boolean(PAGE_EVENT_SLUG[path]) ||
    path === "/festival-travel-egypt" ||
    path.startsWith("/festival-travel-egypt/");
}

const __dirname = dirname(fileURLToPath(import.meta.url));

// ----------------------------------------------------------------------------
// Read the single data source so the audit checks what the data actually says.
// The packages are generated in packageTemplates.ts (ids/eventSlugs are built at
// runtime), so the confirmed flags and exclusions are read straight from source
// and applied to every page that renders a packages block.
// ----------------------------------------------------------------------------
function readPackages() {
  const dir = join(__dirname, "..", "src", "data");
  const sources = ["packageTemplates.ts", "festivalPackages.ts"].map((file) =>
    readFileSync(join(dir, file), "utf8")
  );

  const falseIncludes = new Set();
  const incRe = /\{\s*text:\s*(?:"([^"]+)"|`([^`]+)`)\s*,\s*confirmed:\s*(true|false)\s*\}/g;
  for (const src of sources) {
    let m;
    while ((m = incRe.exec(src))) {
      if (m[3] === "false") falseIncludes.add(m[1] ?? m[2]);
    }
  }

  // PACKAGE_EXCLUDES lives in packageTemplates.ts as an array of plain strings.
  const tpl = sources[0];
  const exStart = tpl.indexOf("PACKAGE_EXCLUDES");
  const exBlock = exStart === -1 ? "" : tpl.slice(exStart, tpl.indexOf("];", exStart));
  const excludes = new Set();
  let m;
  const exRe = /"([^"]+)"/g;
  while ((m = exRe.exec(exBlock))) excludes.add(m[1]);

  // A false item that also appears as an exclusion is allowed (it is disclosed).
  const forbidden = [...falseIncludes].filter(
    (text) => ![...excludes].some((ex) => ex.includes(text))
  );

  // One synthetic package that applies to every packages block. All generated
  // packages currently have a null price (no override sets one).
  return [
    {
      id: "*",
      eventSlug: "*",
      name: "*",
      priceNull: true,
      status: "enquire",
      falseIncludes: forbidden,
      excludes: [...excludes],
    },
  ];
}

// ----------------------------------------------------------------------------
// Tiny HTML helpers (no DOM dependency).
// ----------------------------------------------------------------------------
const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#x27;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));

const stripTags = (html) =>
  decode(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
  ).replace(/\s+/g, " ").trim();

function attr(tag, name) {
  const m = tag.match(new RegExp(`${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, "i"));
  return m ? (m[2] ?? m[3] ?? "") : null;
}

const normPath = (p) => {
  if (!p) return "";
  let s = p.trim();
  if (s.length > 1) s = s.replace(/\/+$/, "");
  return s;
};

// ----------------------------------------------------------------------------
// Checks
// ----------------------------------------------------------------------------
const failures = [];
const failuresByPath = new Map();
const fail = (path, message) => {
  failures.push(`${path}: ${message}`);
  if (!failuresByPath.has(path)) failuresByPath.set(path, []);
  failuresByPath.get(path).push(message);
};

function checkPage(path, html, packages) {
  // <title>
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decode(titleMatch[1]).trim() : "";
  if (!title) fail(path, "missing <title>");
  const brandCount = (title.match(/syren/gi) || []).length;
  if (brandCount === 0) fail(path, `title does not name the brand: "${title}"`);
  if (brandCount > 1) fail(path, `duplicated brand in title: "${title}"`);
  if (title.length > 60) fail(path, `title is ${title.length} chars (> 60): "${title}"`);

  // meta description
  const descTag = html.match(/<meta[^>]+name=["']description["'][^>]*>/i);
  const desc = descTag ? decode(attr(descTag[0], "content") || "").trim() : "";
  if (!desc) fail(path, "missing meta description");
  else if (desc.length < 140 || desc.length > 155)
    fail(path, `description is ${desc.length} chars (want 140-155)`);

  // canonical
  const linkTags = html.match(/<link\b[^>]*>/gi) || [];
  const canonicalTag = linkTags.find((t) => /rel=["']canonical["']/i.test(t));
  const canonical = canonicalTag ? (attr(canonicalTag, "href") || "").trim() : "";
  const canonicalPath = path;
  const expected = `${SITE_URL}${canonicalPath === "/" ? "/" : canonicalPath}`;
  if (!canonical) fail(path, "missing canonical");
  else if (normPath(canonical) !== normPath(expected))
    fail(path, `canonical "${canonical}" != "${expected}"`);

  // h1
  const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
  if (h1Count !== 1) fail(path, `h1 count is ${h1Count} (want 1)`);

  // JSON-LD
  const ldRe = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let ld;
  while ((ld = ldRe.exec(html))) {
    let parsed;
    try {
      parsed = JSON.parse(ld[1]);
    } catch (e) {
      fail(path, `JSON-LD parse error: ${e.message}`);
      continue;
    }
    const offers = [];
    const walk = (node) => {
      if (!node || typeof node !== "object") return;
      if (Array.isArray(node)) return node.forEach(walk);
      const type = node["@type"];
      if (type === "Offer" || (Array.isArray(type) && type.includes("Offer"))) offers.push(node);
      Object.values(node).forEach(walk);
    };
    walk(parsed);
    for (const offer of offers) {
      const price = Number(offer.price);
      if (!Number.isFinite(price) || price <= 0)
        fail(path, `Offer without a real price (price=${JSON.stringify(offer.price)})`);
    }
  }

  // ---- Rendered-content checks, scoped to the packages block ----
  // Other sections of these pages legitimately mention similar phrases, so the
  // package rendering rules are only asserted inside the packages <section>.
  const pkgMarker = html.search(/id=["']packages["']/i);
  if (pkgMarker !== -1) {
    const start = html.lastIndexOf("<section", pkgMarker);
    const nextStart = html.indexOf("<section", pkgMarker + 1);
    const sectionHtml = html.slice(
      start === -1 ? pkgMarker : start,
      nextStart === -1 ? html.length : nextStart
    );
    const sectionText = stripTags(sectionHtml);

    const slug = PAGE_EVENT_SLUG[path];
    const pagePkgs = isPackageSurface(path)
      ? packages.filter((p) => p.eventSlug === "*" || p.eventSlug === slug)
      : packages.filter((p) => p.eventSlug === slug);
    const allNullPriced = pagePkgs.length > 0 && pagePkgs.every((p) => p.priceNull);

    if (/From\s+Price on request/i.test(sectionText))
      fail(path, 'rendered "From Price on request" (price line shown when price is null)');
    if (allNullPriced) {
      if (/From\s+USD/i.test(sectionText))
        fail(path, 'rendered "From USD …" while every package price is null');
      if (/\bdeposit\b/i.test(sectionText))
        fail(path, "rendered a deposit line while every package price is null");
    }

    // confirmed: false items must never render
    const excludedFromCheck = (t, pkg) => pkg.excludes.some((ex) => ex.includes(t));
    const falseTexts = new Set();
    for (const pkg of pagePkgs)
      for (const t of pkg.falseIncludes) if (!excludedFromCheck(t, pkg)) falseTexts.add(t);
    for (const t of falseTexts)
      if (sectionText.includes(t)) fail(path, `rendered an unconfirmed item: "${t}"`);
  }

  // wa.me links must be encoded
  const hrefs = [];
  const aRe = /<a\b[^>]*href\s*=\s*("([^"]*)"|'([^']*)')/gi;
  let a;
  while ((a = aRe.exec(html))) hrefs.push(a[2] ?? a[3] ?? "");
  for (const href of hrefs) {
    if (/wa\.me/i.test(href) && /\s/.test(href))
      fail(path, `unencoded space in wa.me link: ${href.slice(0, 80)}`);
  }
}

// ----------------------------------------------------------------------------
// Main
// ----------------------------------------------------------------------------
async function get(path) {
  const res = await fetch(`${BASE}${path}`, { headers: { "user-agent": "syren-seo-audit" } });
  const html = res.ok ? await res.text() : "";
  return { res, html };
}

/** Read every <loc> from the site's own sitemap and return them as local paths. */
async function getSitemapPaths() {
  const res = await fetch(`${BASE}/sitemap.xml`, {
    headers: { "user-agent": "syren-seo-audit" },
  });
  if (!res.ok) throw new Error(`sitemap returned status ${res.status}`);
  const xml = await res.text();
  const locs = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => m[1]);
  const paths = [];
  for (const loc of locs) {
    try {
      const url = new URL(loc);
      paths.push(normPath(url.pathname) || "/");
    } catch {
      /* ignore malformed loc */
    }
  }
  return Array.from(new Set(paths));
}

async function main() {
  console.log(`🔎 SEO audit against ${BASE}\n`);

  let PAGES;
  try {
    PAGES = await getSitemapPaths();
  } catch (e) {
    console.error(`❌ could not read sitemap: ${e.message}`);
    process.exit(1);
  }
  if (PAGES.length === 0) {
    console.error("❌ sitemap contained no URLs");
    process.exit(1);
  }
  console.log(`   ${PAGES.length} URLs from /sitemap.xml\n`);

  const packages = readPackages();
  const internalLinks = new Set();

  for (const path of PAGES) {
    let html;
    try {
      ({ html } = await get(path));
    } catch (e) {
      fail(path, `could not fetch: ${e.message}`);
      continue;
    }
    if (!html) {
      fail(path, "returned an empty body");
      continue;
    }
    checkPage(path, html, packages);

    // Collect internal anchors for the broken-link check.
    const aRe = /<a\b[^>]*href\s*=\s*("([^"]*)"|'([^']*)')/gi;
    let a;
    while ((a = aRe.exec(html))) {
      const href = (a[2] ?? a[3] ?? "").trim();
      if (!href.startsWith("/") || href.startsWith("//")) continue;
      internalLinks.add(href.split("#")[0].split("?")[0]);
    }
  }

  // Broken internal link check (dedup against the pages we already know exist).
  const known = new Set(PAGES.map(normPath));
  for (const href of internalLinks) {
    const clean = normPath(href) || "/";
    if (known.has(clean)) continue;
    try {
      const res = await fetch(`${BASE}${href}`, {
        redirect: "manual",
        headers: { "user-agent": "syren-seo-audit" },
      });
      if (res.status >= 400) fail(href, `broken internal link (status ${res.status})`);
    } catch (e) {
      fail(href, `broken internal link (${e.message})`);
    }
  }

  // ---- Per-URL report ----
  console.log("   Per-URL results:");
  for (const path of PAGES) {
    const issues = failuresByPath.get(path);
    if (!issues || issues.length === 0) {
      console.log(`   ✅ ${path}`);
    } else {
      console.log(`   ❌ ${path} — ${issues.length} issue(s)`);
    }
  }

  if (failures.length === 0) {
    console.log(`\n✅ Passed: ${PAGES.length} pages, all checks green.`);
    return;
  }
  console.error(`\n❌ ${failures.length} issue(s) found:\n`);
  for (const f of failures) console.error(`   - ${f}`);
  process.exitCode = 1;
}

main().catch((e) => {
  console.error("Audit crashed:", e);
  process.exit(1);
});
