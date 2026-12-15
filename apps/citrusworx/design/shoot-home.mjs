/*
  Homepage visual evidence: full pages at six widths and section closeups.

  Full pages: one browser context per width and mode.
  Sections: one page per mode, reused, because a tall section cannot be
  "scrolled into view" and section screenshots scroll on their own.

  Usage: node design/shoot-home.mjs http://127.0.0.1:4173/ [prefix]
*/

import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const designDir = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(designDir, "review");
const url = process.argv[2] ?? "http://127.0.0.1:4173/";
const prefix = process.argv[3] ?? "home";

const WIDTHS = [
  { name: "360", width: 360, height: 800 },
  { name: "390", width: 390, height: 844 },
  { name: "768", width: 768, height: 1024 },
  { name: "1024", width: 1024, height: 800 },
  { name: "1440", width: 1440, height: 900 },
  { name: "1920", width: 1920, height: 1080 }
];

const SECTIONS = [
  ["hero", "#hero"],
  ["schematic", "#hero-schematic"],
  ["philosophy", "#philosophy"],
  ["ecosystem", "#ecosystem"],
  ["webengine", "#webengine"],
  ["juice", "#juice"],
  ["research", "#research"],
  ["journal", "#journal"],
  ["closing", "#closing"],
  ["nav", "body > div > nav"],
  ["footer", "footer"]
];

mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();

const open = async (mode, viewport) => {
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
  await page.waitForTimeout(300);
  return { context, page };
};

for (const mode of ["light", "dark"]) {
  for (const viewport of WIDTHS) {
    const { context, page } = await open(mode, viewport);
    const file = path.join(outDir, `${prefix}-${mode}-${viewport.name}.png`);
    await page.screenshot({ path: file, fullPage: true });
    console.log(path.relative(process.cwd(), file));
    await context.close();
  }
}

for (const mode of ["light", "dark"]) {
  const { context, page } = await open(mode, { width: 1440, height: 900 });
  for (const [label, selector] of SECTIONS) {
    try {
      const file = path.join(outDir, `${prefix}-section-${label}-${mode}.png`);
      await page.locator(selector).first().screenshot({ path: file, timeout: 20000 });
      console.log(path.relative(process.cwd(), file));
    } catch (error) {
      console.error(`could not capture ${label} (${mode}): ${String(error).split("\n")[0]}`);
    }
  }
  await context.close();
}

await browser.close();
