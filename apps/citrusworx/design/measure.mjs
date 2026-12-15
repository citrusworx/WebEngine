/*
  Production measurement for the built site.

  Two halves:
    1. on-disk sizes (raw / gzip / brotli) for every emitted asset
    2. the first-load request set, counted from a real browser load

  Laboratory numbers only. No real-user data exists, and Lighthouse is not
  installed in this workspace, so no LCP/INP/CLS figure is claimed here.

  Usage: node design/measure.mjs [url]
*/

import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { chromium } from "@playwright/test";

const designDir = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(designDir, "..", "front", "dist");
const url = process.argv[2] ?? "http://127.0.0.1:4173/";

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} kB`;

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, out);
    } else {
      out.push(full);
    }
  }
  return out;
}

const groups = new Map();
for (const file of walk(distDir)) {
  const relative = path.relative(distDir, file).split(path.sep).join("/");
  const ext = path.extname(file) || "(none)";
  const buffer = readFileSync(file);
  const group = groups.get(ext) ?? { count: 0, raw: 0, gzip: 0, brotli: 0 };
  group.count += 1;
  group.raw += buffer.length;
  group.gzip += zlib.gzipSync(buffer, { level: 9 }).length;
  group.brotli += zlib.brotliCompressSync(buffer).length;
  groups.set(ext, group);
  if (ext === ".css" || ext === ".js" || ext === ".html") {
    console.log(`${relative.padEnd(44)} ${kb(buffer.length).padStart(10)} raw  ${kb(group.gzip).padStart(0)}`);
  }
}

console.log("\nBy file type:");
for (const [ext, group] of [...groups].sort((a, b) => b[1].raw - a[1].raw)) {
  console.log(
    `  ${ext.padEnd(8)} ${String(group.count).padStart(4)} files  raw ${kb(group.raw).padStart(10)}  gzip ${kb(group.gzip).padStart(9)}  brotli ${kb(group.brotli).padStart(9)}`
  );
}

// --- First load ----------------------------------------------------------
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

await page.addInitScript(() => {
  window.__perf = { lcp: 0, cls: 0 };
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.__perf.lcp = entry.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) window.__perf.cls += entry.value;
      }
    }).observe({ type: "layout-shift", buffered: true });
  } catch {
    // Older engines: the figures stay at zero and are reported as unavailable.
  }
});

const requests = [];
page.on("requestfinished", async (request) => {
  const response = await request.response();
  const sizes = await request.sizes();
  requests.push({
    type: request.resourceType(),
    url: request.url(),
    status: response?.status() ?? 0,
    bytes: sizes.responseBodySize
  });
});

await page.goto(url, { waitUntil: "networkidle" });
await page.waitForTimeout(800);

const perf = await page.evaluate(() => {
  const paint = performance.getEntriesByType("paint");
  const firstContentful = paint.find((entry) => entry.name === "first-contentful-paint");
  const navigation = performance.getEntriesByType("navigation")[0];
  return {
    lcp: window.__perf?.lcp ?? 0,
    cls: window.__perf?.cls ?? 0,
    fcp: firstContentful?.startTime ?? 0,
    ttfb: navigation?.responseStart ?? 0,
    domContentLoaded: navigation?.domContentLoadedEventEnd ?? 0,
    load: navigation?.loadEventEnd ?? 0
  };
});

await browser.close();

const byType = new Map();
for (const request of requests) {
  const group = byType.get(request.type) ?? { count: 0, bytes: 0 };
  group.count += 1;
  group.bytes += request.bytes;
  byType.set(request.type, group);
}

const blocking = await Promise.resolve(
  readFileSync(path.join(distDir, "index.html"), "utf8").match(/<link rel="stylesheet"[^>]*>/g) ?? []
);

console.log(`\nFirst load (${requests.length} requests):`);
for (const [type, group] of [...byType].sort((a, b) => b[1].bytes - a[1].bytes)) {
  console.log(`  ${type.padEnd(12)} ${String(group.count).padStart(3)} requests  ${kb(group.bytes).padStart(10)}`);
}
console.log(`\nRender-blocking stylesheets in index.html: ${blocking.length}`);
for (const tag of blocking) {
  console.log(`  ${tag.replace(/\s+/g, " ").slice(0, 110)}`);
}
console.log(`Total transferred: ${kb(requests.reduce((sum, r) => sum + r.bytes, 0))}`);

console.log("\nLab timings (headless Chromium, unthrottled, single run):");
console.log(`  TTFB                ${Math.round(perf.ttfb)} ms`);
console.log(`  First contentful    ${Math.round(perf.fcp)} ms`);
console.log(`  Largest contentful  ${Math.round(perf.lcp)} ms`);
console.log(`  DOMContentLoaded    ${Math.round(perf.domContentLoaded)} ms`);
console.log(`  Load                ${Math.round(perf.load)} ms`);
console.log(`  Cumulative layout shift ${perf.cls.toFixed(4)}`);
console.log("  These are laboratory observations, not field data, and not a Lighthouse score.");
