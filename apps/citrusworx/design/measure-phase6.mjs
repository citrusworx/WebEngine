/*
  Phase 6 performance measurement.

  Reports asset sizes, three cold loads and one warm load, plus one throttled
  load (Slow 4G + 4x CPU). INP is not measurable in this harness and is not
  claimed. Laboratory only.

  Usage: node design/measure-phase6.mjs http://127.0.0.1:4174
*/

import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { chromium } from "@playwright/test";

const designDir = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(designDir, "..", "front", "dist");
const origin = (process.argv[2] ?? "http://127.0.0.1:4174").replace(/\/+$/, "");
const kb = (n) => `${(n / 1024).toFixed(1)} kB`;

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    entry.isDirectory() ? walk(full, out) : out.push(full);
  }
  return out;
}

// --- On-disk sizes -------------------------------------------------------
const byExt = new Map();
for (const file of walk(distDir)) {
  const ext = path.extname(file) || "(none)";
  const buffer = readFileSync(file);
  const group = byExt.get(ext) ?? { count: 0, raw: 0, gzip: 0, brotli: 0 };
  group.count += 1;
  group.raw += buffer.length;
  group.gzip += zlib.gzipSync(buffer, { level: 9 }).length;
  group.brotli += zlib.brotliCompressSync(buffer).length;
  byExt.set(ext, group);
}

console.log("Asset sizes:");
for (const [ext, g] of [...byExt].sort((a, b) => b[1].raw - a[1].raw)) {
  console.log(
    `  ${ext.padEnd(7)} ${String(g.count).padStart(4)} files  raw ${kb(g.raw).padStart(10)}  gzip ${kb(g.gzip).padStart(9)}  brotli ${kb(g.brotli).padStart(9)}`
  );
}

// --- Loads ---------------------------------------------------------------
const browser = await chromium.launch();
const version = browser.version();

const measure = async ({ throttle = false, warm = false } = {}) => {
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
      // no observer support
    }
  });

  const client = await context.newCDPSession(page);
  if (throttle) {
    await client.send("Network.enable");
    await client.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 150,
      downloadThroughput: (1.6 * 1024 * 1024) / 8,
      uploadThroughput: (750 * 1024) / 8
    });
    await client.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  }

  const requests = [];
  page.on("requestfinished", async (request) => {
    const sizes = await request.sizes();
    requests.push({ type: request.resourceType(), bytes: sizes.responseBodySize });
  });

  if (warm) {
    await page.goto(origin, { waitUntil: "networkidle" });
    await page.reload({ waitUntil: "networkidle" });
  } else {
    await page.goto(origin, { waitUntil: "networkidle" });
  }
  await page.waitForTimeout(700);

  const perf = await page.evaluate(() => {
    const paint = performance.getEntriesByType("paint");
    const nav = performance.getEntriesByType("navigation")[0];
    return {
      lcp: window.__perf?.lcp ?? 0,
      cls: window.__perf?.cls ?? 0,
      fcp: paint.find((entry) => entry.name === "first-contentful-paint")?.startTime ?? 0,
      ttfb: nav?.responseStart ?? 0,
      load: nav?.loadEventEnd ?? 0
    };
  });

  const transferred = requests.reduce((sum, request) => sum + request.bytes, 0);
  await context.close();
  return { ...perf, requests: requests.length, transferred };
};

const cold = [];
for (let i = 0; i < 3; i += 1) {
  cold.push(await measure());
}
const warm = await measure({ warm: true });
const slow = await measure({ throttle: true });

await browser.close();

const show = (label, run) =>
  console.log(
    `  ${label.padEnd(18)} LCP ${String(Math.round(run.lcp)).padStart(5)} ms  FCP ${String(Math.round(run.fcp)).padStart(5)} ms  CLS ${run.cls.toFixed(4)}  TTFB ${String(Math.round(run.ttfb)).padStart(4)} ms  ${run.requests} req  ${kb(run.transferred)}`
  );

console.log(`\nLoad runs (Chromium ${version}, localhost, ${origin}):`);
cold.forEach((run, index) => show(`cold run ${index + 1}`, run));
show("warm reload", warm);
show("slow 4G, 4x CPU", slow);

const avg = cold.reduce((sum, run) => sum + run.lcp, 0) / cold.length;
console.log(`\nCold LCP average: ${Math.round(avg)} ms across ${cold.length} runs`);
console.log("INP is not measured by this harness. Field Core Web Vitals are not available.");
