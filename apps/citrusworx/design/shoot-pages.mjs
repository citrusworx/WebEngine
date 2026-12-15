/*
  Per-page visual evidence: desktop light and dark, plus a phone capture.

  Usage: node design/shoot-pages.mjs http://127.0.0.1:5173/
*/

import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const designDir = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(designDir, "review");
const origin = (process.argv[2] ?? "http://127.0.0.1:5173/").replace(/\/+$/, "");

const ROUTES = [
  ["", "home"],
  ["ecosystem/", "ecosystem"],
  ["products/", "products"],
  ["webengine/", "webengine"],
  ["research/", "research"],
  ["journal/", "journal"],
  ["about/", "about"],
  ["developers/", "developers"],
  ["contact/", "contact"],
  ["design/", "design"]
];

const SHOTS = [
  { mode: "light", width: 1440, height: 900 },
  { mode: "dark", width: 1440, height: 900 },
  { mode: "light", width: 390, height: 844 }
];

mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();

for (const [route, slug] of ROUTES) {
  for (const shot of SHOTS) {
    const context = await browser.newContext({
      viewport: { width: shot.width, height: shot.height },
      deviceScaleFactor: 1
    });
    await context.addInitScript((chosen) => {
      try {
        localStorage.setItem("citrusworx-theme", chosen);
      } catch {
        // Ignore: falls back to the system preference.
      }
    }, shot.mode);

    const page = await context.newPage();
    await page.goto(`${origin}/${route}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
    const file = path.join(outDir, `page-${slug}-${shot.mode}-${shot.width}.png`);
    await page.screenshot({ path: file, fullPage: true });
    console.log(path.relative(process.cwd(), file));
    await context.close();
  }
}

await browser.close();
