/*
  Visual capture for the CitrusWorx theme specimen.

  Writes full-page screenshots for light and dark at the viewports the site is
  validated against. This is evidence collection, not a test: a green run says
  the page rendered, not that it looks right.

  Usage: node design/screenshots.mjs
*/

import { mkdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const designDir = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(designDir, "..");
const specimen = pathToFileURL(path.join(appRoot, "front", "specimen.html")).href;
const outDir = path.join(designDir, "review");

const VIEWPORTS = [
  { name: "360", width: 360, height: 800 },
  { name: "390", width: 390, height: 844 },
  { name: "768", width: 768, height: 1024 },
  { name: "1024", width: 1024, height: 800 },
  { name: "1440", width: 1440, height: 900 },
  { name: "1920", width: 1920, height: 1080 }
];

mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();

for (const mode of ["light", "dark"]) {
  for (const viewport of VIEWPORTS) {
    const page = await browser.newPage({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: 1
    });
    await page.goto(`${specimen}?mode=${mode}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(400);
    const file = path.join(outDir, `specimen-${mode}-${viewport.name}.png`);
    await page.screenshot({ path: file, fullPage: true });
    console.log(`${path.relative(process.cwd(), file)}`);
    await page.close();
  }
}

await browser.close();
