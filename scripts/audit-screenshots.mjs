/**
 * Audit screenshots — light and dark themes at 390 px and 1440 px.
 *
 * Usage:
 *   node scripts/audit-screenshots.mjs [outDir] [baseUrl]
 *
 * Defaults to docs/audit/pass5 against the production site. Captures the PASS 5
 * pages (package pages, group pages, the solo guide and the Pyramids events
 * page) as full-page PNGs for design/SEO evidence.
 */
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve(process.argv[2] || "docs/audit/pass5");
const BASE = process.argv[3] || "https://www.syrentravel.com";

const PAGES = [
  ["anyma-egypt-2027", "/anyma-egypt-2027"],
  ["shakira-egypt-2027", "/shakira-egypt-2027"],
  ["festival-travel-egypt-recap-festival", "/festival-travel-egypt/recap-festival"],
  ["starlight-festival-egypt", "/starlight-festival-egypt"],
  ["zamna-egypt-travel", "/zamna-egypt-travel"],
  ["group-travel-experience-anyma-pyramids", "/group-travel-experience/anyma-pyramids"],
  [
    "group-travel-experience-zamna-giza-10th-anniversary",
    "/group-travel-experience/zamna-giza-10th-anniversary",
  ],
  [
    "group-travel-experience-starlight-festival-2027",
    "/group-travel-experience/starlight-festival-2027",
  ],
  [
    "group-travel-experience-shakira-live-performance",
    "/group-travel-experience/shakira-live-performance",
  ],
  ["solo-travel-egypt-festivals", "/solo-travel-egypt-festivals"],
  ["pyramids-events", "/pyramids-events"],
];

const THEMES = ["light", "dark"];
const VIEWPORTS = {
  "390": { width: 390, height: 844 },
  "1440": { width: 1440, height: 900 },
};

fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
let count = 0;

for (const theme of THEMES) {
  for (const [vpName, viewport] of Object.entries(VIEWPORTS)) {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
    await context.addInitScript((t) => {
      try {
        localStorage.setItem("syren_theme", t);
      } catch {
        /* ignore */
      }
    }, theme);
    const page = await context.newPage();

    for (const [name, url] of PAGES) {
      try {
        await page.goto(BASE + url, { waitUntil: "networkidle", timeout: 90000 });
        await page.evaluate((t) => {
          document.documentElement.classList.toggle("dark", t === "dark");
        }, theme);
        await page.waitForTimeout(700);
        const file = path.join(OUT, `${name}--${theme}--${vpName}.png`);
        await page.screenshot({ path: file, fullPage: true });
        const kb = Math.round(fs.statSync(file).size / 1024);
        count += 1;
        console.log(`saved ${path.basename(file)} (${kb} KB)`);
      } catch (error) {
        console.log(`FAILED ${name} ${theme} ${vpName}: ${error.message}`);
      }
    }

    await context.close();
  }
}

await browser.close();
console.log(`\nTOTAL ${count} screenshots in ${OUT}`);
