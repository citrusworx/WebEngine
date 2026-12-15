/*
  Phase 6 validation: accessibility (axe), metadata, reliability, CSS coverage.

  Runs against a preview server so the measured pages are the production build.
  Saves full results to design/review/phase-6/ and prints a summary.

  Usage: node design/validate-phase6.mjs http://127.0.0.1:4174
*/

import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const designDir = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(designDir, "review", "phase-6");
mkdirSync(outDir, { recursive: true });

const origin = (process.argv[2] ?? "http://127.0.0.1:4174").replace(/\/+$/, "");
const ROUTES = [
  "/",
  "/ecosystem/",
  "/products/",
  "/webengine/",
  "/research/",
  "/journal/",
  "/about/",
  "/developers/",
  "/contact/",
  "/design/"
];

const AXE_URL = "https://cdn.jsdelivr.net/npm/axe-core@4.10.2/axe.min.js";
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const browser = await chromium.launch();
const report = { origin, routes: {}, axe: {}, meta: {}, reliability: {} };

const contextFor = async (mode) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addInitScript((chosen) => {
    try {
      localStorage.setItem("citrusworx-theme", chosen);
    } catch {
      // ignore
    }
  }, mode);
  return context;
};

// --- Metadata and accessibility -----------------------------------------
for (const route of ROUTES) {
  report.meta[route] = {};
  report.axe[route] = {};

  for (const mode of ["light", "dark"]) {
    const context = await contextFor(mode);
    const page = await context.newPage();
    const response = await page.goto(`${origin}${route}`, { waitUntil: "networkidle" });

    if (mode === "light") {
      report.meta[route] = await page.evaluate(() => {
        const meta = (name) => document.querySelector(`meta[name="${name}"]`)?.content ?? null;
        const property = (name) => document.querySelector(`meta[property="${name}"]`)?.content ?? null;
        return {
          status: 0,
          title: document.title,
          description: meta("description"),
          canonical: document.querySelector('link[rel="canonical"]')?.href ?? null,
          ogImage: property("og:image"),
          ogUrl: property("og:url"),
          h1: document.querySelectorAll("h1").length,
          lang: document.documentElement.lang,
          theme: document.documentElement.getAttribute("theme"),
          textLength: (document.body.innerText ?? "").trim().length
        };
      });
      report.meta[route].status = response?.status() ?? 0;
    }

    await page.addScriptTag({ url: AXE_URL });
    const result = await page.evaluate(async (tags) => {
      const results = await window.axe.run(document, { runOnly: { type: "tag", values: tags } });
      return results.violations.map((violation) => ({
        id: violation.id,
        impact: violation.impact,
        help: violation.help,
        nodes: violation.nodes.length,
        sample: violation.nodes.slice(0, 2).map((node) => node.target.join(" "))
      }));
    }, AXE_TAGS);

    report.axe[route][mode] = result;
    await context.close();
  }
}

// --- CSS coverage: selectors that never match any intended page ----------
{
  const context = await contextFor("light");
  const unmatched = new Map();
  let total = 0;
  for (const route of ROUTES) {
    const page = await context.newPage();
    await page.goto(`${origin}${route}`, { waitUntil: "networkidle" });
    const result = await page.evaluate(() => {
      const seen = [];
      let total = 0;
      for (const sheet of document.styleSheets) {
        let rules;
        try {
          rules = sheet.cssRules;
        } catch {
          continue;
        }
        for (const rule of rules) {
          if (!rule.selectorText) continue;
          for (const selector of rule.selectorText.split(",")) {
            const trimmed = selector.trim();
            if (!trimmed) continue;
            total += 1;
            try {
              if (!document.querySelector(trimmed)) seen.push(trimmed);
            } catch {
              // Dynamic or pseudo selector we cannot test; count as matched.
            }
          }
        }
      }
      return { total, unmatched: seen };
    });
    total = Math.max(total, result.total);
    for (const selector of result.unmatched) {
      unmatched.set(selector, (unmatched.get(selector) ?? 0) + 1);
    }
    await page.close();
  }
  await context.close();
  const alwaysUnmatched = [...unmatched].filter(([, count]) => count === ROUTES.length);
  report.css = {
    routesScanned: ROUTES.length,
    selectorsSeen: total,
    selectorsUnmatchedOnAllPages: alwaysUnmatched.length,
    percent: ((alwaysUnmatched.length / total) * 100).toFixed(1),
    sample: alwaysUnmatched.slice(0, 25).map(([selector]) => selector)
  };
}

// --- Reliability ---------------------------------------------------------
{
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
  const page = await context.newPage();
  const nojs = {};
  for (const route of ROUTES) {
    const response = await page.goto(`${origin}${route}`, { waitUntil: "domcontentloaded" });
    nojs[route] = {
      status: response?.status() ?? 0,
      textLength: (await page.evaluate(() => (document.body.innerText ?? "").trim().length)) || 0
    };
  }
  const missing = await page.goto(`${origin}/does-not-exist/`, { waitUntil: "domcontentloaded" });
  report.reliability.noJs = nojs;
  report.reliability.notFound = {
    status: missing?.status() ?? 0,
    bodyHasNotFound: (await page.evaluate(() => document.body.innerText)).includes("not here")
  };
  await context.close();
}

await browser.close();

writeFileSync(path.join(outDir, "axe.json"), JSON.stringify(report.axe, null, 2));
writeFileSync(path.join(outDir, "meta.json"), JSON.stringify(report.meta, null, 2));
writeFileSync(path.join(outDir, "css-coverage.json"), JSON.stringify(report.css, null, 2));

const totals = { light: 0, dark: 0 };
for (const route of ROUTES) {
  totals.light += report.axe[route].light.length;
  totals.dark += report.axe[route].dark.length;
}

console.log("AXE violations by route (light/dark):");
for (const route of ROUTES) {
  const l = report.axe[route].light;
  const d = report.axe[route].dark;
  const ids = [...new Set([...l, ...d].map((v) => v.id))];
  console.log(`  ${route.padEnd(14)} ${String(l.length).padStart(2)}/${String(d.length).padStart(2)}  ${ids.join(", ")}`);
}
console.log(`Totals: light ${totals.light}, dark ${totals.dark}`);

console.log("\nMetadata:");
for (const route of ROUTES) {
  const m = report.meta[route];
  console.log(
    `  ${route.padEnd(14)} ${m.status}  title=${m.title ? "yes" : "NO"} desc=${m.description ? "yes" : "NO"} canonical=${m.canonical ? "yes" : "NO"} og=${m.ogImage ? "yes" : "NO"} h1=${m.h1}`
  );
}

console.log("\nCSS coverage across the ten pages:");
console.log(
  `  selectors seen ${report.css.selectorsSeen}, unmatched on all pages ${report.css.selectorsUnmatchedOnAllPages} (${report.css.percent}%)`
);
console.log(`  sample: ${report.css.sample.slice(0, 8).join(" | ")}`);

console.log("\nReliability (no JavaScript):");
for (const route of ROUTES) {
  const r = report.reliability.noJs[route];
  console.log(`  ${route.padEnd(14)} ${r.status}  ${r.textLength} chars`);
}
console.log(
  `  404 route: status ${report.reliability.notFound.status}, CitrusWorx 404 content: ${report.reliability.notFound.bodyHasNotFound}`
);
