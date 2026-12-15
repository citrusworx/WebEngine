/*
  Screenshots of the built site (or any served URL).

  Usage:
    node design/shoot-site.mjs http://127.0.0.1:4173/ [prefix]

  Light and dark are captured by setting the pre-paint storage choice through
  an init script, so this measures the real resolver rather than a query flag.
*/

import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const designDir = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(designDir, "review");
const url = process.argv[2] ?? "http://127.0.0.1:4173/";
const prefix = process.argv[3] ?? "site";

const VIEWPORTS = [
  { name: "390", width: 390, height: 844 },
  { name: "768", width: 768, height: 1024 },
  { name: "1440", width: 1440, height: 900 }
];

mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();

for (const mode of ["light", "dark"]) {
  for (const viewport of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: 1
    });
    await context.addInitScript((chosen) => {
      try {
        localStorage.setItem("citrusworx-theme", chosen);
      } catch {
        // Ignore: the pre-paint script falls back to the system preference.
      }
    }, mode);

    const page = await context.newPage();
    await page.goto(url, { waitUntil: "networkidle" });
    await page.waitForTimeout(400);
    const file = path.join(outDir, `${prefix}-${mode}-${viewport.name}.png`);
    await page.screenshot({ path: file, fullPage: true });
    console.log(path.relative(process.cwd(), file));
    await context.close();
  }
}

await browser.close();
