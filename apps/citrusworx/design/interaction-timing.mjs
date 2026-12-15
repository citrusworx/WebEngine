/*
  Phase 6.1 — interaction latency (laboratory).

  Measures the time from a dispatched interaction to the DOM change it causes,
  and collects Event Timing entries for the same interactions. This is not INP:
  INP requires field data and a representative interaction population.

  Usage: node design/interaction-timing.mjs http://127.0.0.1:4174
*/

import { chromium } from "@playwright/test";

const origin = (process.argv[2] ?? "http://127.0.0.1:4174").replace(/\/+$/, "");
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

await page.addInitScript(() => {
  window.__events = [];
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        window.__events.push({
          name: entry.name,
          duration: Math.round(entry.duration),
          processing: Math.round((entry.processingEnd ?? 0) - (entry.processingStart ?? 0))
        });
      }
    }).observe({ type: "event", durationThreshold: 16, buffered: true });
  } catch {
    // no Event Timing support
  }
});

await page.goto(`${origin}/`, { waitUntil: "networkidle" });

const results = [];

const measure = async (label, action, predicate) => {
  const start = await page.evaluate(() => performance.now());
  await action();
  let changed = true;
  try {
    await page.waitForFunction(predicate, null, { timeout: 2000, polling: "raf" });
  } catch {
    changed = false;
  }
  const end = await page.evaluate(() => performance.now());
  results.push({ label, ms: Math.round(end - start), changed });
};

// Theme switch (desktop header control).
await measure(
  "theme switch (light → dark)",
  () => page.locator("[data-mode-toggle]:visible").first().click(),
  () => document.documentElement.getAttribute("theme") === "citrusworx-dark"
);

await measure(
  "demo surface toggle",
  () => page.locator("[data-demo-tone]").click(),
  () => document.querySelector("#juice-demo article")?.getAttribute("surfaceTone") === "soft"
);

// Mobile navigation (separate page at 390).
{
  const mobile = await context.newPage();
  await mobile.setViewportSize({ width: 390, height: 844 });
  await mobile.goto(`${origin}/`, { waitUntil: "networkidle" });

  const start = await mobile.evaluate(() => performance.now());
  await mobile.locator('nav[type="mobile"]').first().click();
  await mobile.waitForFunction(
    () => document.querySelector('nav[type="sidebar"]')?.hidden === false,
    null,
    { timeout: 2000, polling: "raf" }
  );
  const end = await mobile.evaluate(() => performance.now());
  results.push({ label: "mobile menu open", ms: Math.round(end - start), changed: true });

  const start2 = await mobile.evaluate(() => performance.now());
  await mobile.keyboard.press("Escape");
  await mobile.waitForFunction(
    () => document.querySelector('nav[type="sidebar"]')?.hidden === true,
    null,
    { timeout: 2000, polling: "raf" }
  );
  const end2 = await mobile.evaluate(() => performance.now());
  results.push({ label: "mobile menu close (Escape)", ms: Math.round(end2 - start2), changed: true });

  await mobile.close();
}

// Design page: Juice controls.
{
  const design = await context.newPage();
  await design.goto(`${origin}/design/`, { waitUntil: "networkidle" });

  const start = await design.evaluate(() => performance.now());
  await design.locator("[checkbox]").first().click();
  await design.waitForFunction(
    () => document.querySelector("[checkbox]")?.getAttribute("aria-checked") === "true",
    null,
    { timeout: 2000, polling: "raf" }
  );
  const end = await design.evaluate(() => performance.now());
  results.push({ label: "design checkbox toggle", ms: Math.round(end - start), changed: true });

  const start2 = await design.evaluate(() => performance.now());
  await design.locator("select[select]").first().selectOption({ index: 1 });
  const end2 = await design.evaluate(() => performance.now());
  results.push({ label: "design select change", ms: Math.round(end2 - start2), changed: true });

  await design.close();
}

const events = await page.evaluate(() => window.__events ?? []);
await browser.close();

console.log("Interaction latency (dispatch → observed DOM change, lab, Chromium):");
for (const result of results) {
  console.log(`  ${result.label.padEnd(32)} ${String(result.ms).padStart(5)} ms  ${result.changed ? "ok" : "NO CHANGE"}`);
}

console.log("\nEvent Timing entries (duration ≥ 16 ms):");
if (events.length === 0) {
  console.log("  none above threshold");
} else {
  for (const event of events.slice(0, 12)) {
    console.log(`  ${event.name.padEnd(10)} duration ${event.duration} ms, processing ${event.processing} ms`);
  }
}

console.log("\nThese are laboratory timings for specific controls, not field INP.");
