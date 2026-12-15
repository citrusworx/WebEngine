/*
  Small computed-style probe for the specimen. Prints the facts that a
  screenshot cannot settle: geometry, background, border and colour per
  selector. Development tool, not a test.

  Usage: node design/inspect.mjs [mode]
*/

import path from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const designDir = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(designDir, "..");
const specimen = pathToFileURL(path.join(appRoot, "front", "specimen.html")).href;
const mode = process.argv[2] ?? "light";

const SELECTORS = [
  "html",
  "body",
  "nav",
  "nav > [container]",
  "[container]",
  "[hero]",
  "[hero-title]",
  "[stats]",
  "[stat]",
  "[tier-diagram]",
  "[tier]",
  "[arch-stack]",
  "[arch-layer]",
  "[workflow]",
  "[workflow-step]",
  "[workflow-step-marker]",
  "[cta]",
  "[cta] button",
  "[cta] button[btn=outline]",
  "footer",
  "footer h4",
  "footer a",
  "[code-block]"
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(`${specimen}?mode=${mode}`, { waitUntil: "networkidle" });

for (const selector of SELECTORS) {
  const el = await page.$(selector);
  if (!el) {
    console.log(`${selector}: NOT FOUND`);
    continue;
  }
  const info = await el.evaluate((node) => {
    const s = getComputedStyle(node);
    const r = node.getBoundingClientRect();
    return {
      display: s.display,
      width: Math.round(r.width),
      left: Math.round(r.left),
      bg: s.backgroundColor,
      color: s.color,
      border: `${s.borderTopWidth} ${s.borderTopStyle} ${s.borderTopColor}`,
      font: `${s.fontFamily.split(",")[0]} ${s.fontSize}/${s.lineHeight}`
    };
  });
  console.log(
    `${selector.padEnd(28)} ${info.display.padEnd(12)} w=${String(info.width).padEnd(5)} x=${String(
      info.left
    ).padEnd(5)} bg=${info.bg.padEnd(22)} color=${info.color.padEnd(22)} border=${info.border}`
  );
}

await browser.close();
