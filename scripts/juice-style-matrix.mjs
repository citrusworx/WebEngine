#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(repoRoot, "libraries", "juice", "dist");
const baselinePath = join(
  repoRoot,
  "libraries",
  "juice",
  "test",
  "computed-style.baseline.json"
);

const writeMode = process.argv.includes("--write");
const themeName = process.argv.find((arg) => arg.startsWith("--theme="))?.slice(8) ?? "kiwipress";

const VIEWPORTS = [
  { name: "1280", width: 1280, height: 900 },
  { name: "900", width: 900, height: 900 },
  { name: "700", width: 700, height: 900 },
  { name: "480", width: 480, height: 900 }
];

const SIDE = ["padding-top", "padding-right", "padding-bottom", "padding-left"];
const MARGIN = ["margin-top", "margin-right", "margin-bottom", "margin-left"];

const MATRIX = [
  { id: "gap-0.5", attrs: { gap: "0.5" }, props: ["gap"] },
  { id: "gap-2", attrs: { gap: "2" }, props: ["gap"] },
  { id: "gap-0.5rem", attrs: { gap: "0.5rem" }, props: ["gap"] },
  { id: "gap-cozy", attrs: { gap: "cozy" }, props: ["gap"] },
  { id: "gap-8px", attrs: { gap: "8px" }, props: ["gap"] },
  { id: "padding-1", attrs: { padding: "1rem" }, props: SIDE },
  { id: "padding-8px", attrs: { padding: "8px" }, props: SIDE },
  { id: "padding-10pct", attrs: { padding: "10%" }, props: SIDE },
  { id: "padding-cozy", attrs: { padding: "cozy" }, props: SIDE },
  { id: "padding-x", attrs: { paddingX: "1" }, props: SIDE },
  { id: "padding-y", attrs: { paddingY: "2" }, props: SIDE },
  { id: "paddingX-cozy", attrs: { paddingX: "cozy" }, props: SIDE },
  { id: "margin-2", attrs: { margin: "2" }, props: MARGIN },
  { id: "margin-2rem", attrs: { margin: "2rem" }, props: MARGIN },
  { id: "margin-8px", attrs: { margin: "8px" }, props: MARGIN },
  { id: "margin-y", attrs: { marginY: "1" }, props: MARGIN },
  { id: "marginY-cozy", attrs: { marginY: "cozy" }, props: MARGIN },
  { id: "width-10", attrs: { width: "10" }, props: ["width"] },
  { id: "width-10rem", attrs: { width: "10rem" }, props: ["width"] },
  { id: "width-50pct", attrs: { width: "50%" }, props: ["width"] },
  { id: "width-10vw", attrs: { width: "10vw" }, props: ["width"] },
  { id: "height-20", attrs: { height: "20" }, props: ["height"] },
  { id: "height-20rem", attrs: { height: "20rem" }, props: ["height"] },
  { id: "height-50pct", attrs: { height: "50%" }, props: ["height"] },
  { id: "height-10vh", attrs: { height: "10vh" }, props: ["height"] }
];

const css = readFileSync(join(dist, "index.css"), "utf8");
const theme = readFileSync(join(dist, "themes", `${themeName}.css`), "utf8");

const browser = await chromium.launch();
const page = await browser.newPage();
await page.route("**/*", (route) =>
  route.request().url().startsWith("data:") ? route.continue() : route.abort()
);

await page.setContent(
  `<!doctype html><html><head><meta charset="utf-8"><style>${css}\n${theme}</style></head>` +
    `<body theme="${themeName}"><div id="host"></div></body></html>`,
  { waitUntil: "domcontentloaded" }
);

await page.evaluate((matrix) => {
  const host = document.getElementById("host");
  for (const entry of matrix) {
    const el = document.createElement("div");
    el.id = entry.id;
    for (const [key, value] of Object.entries(entry.attrs)) {
      el.setAttribute(key, value);
    }
    host.append(el);
  }
}, MATRIX);

const snapshot = {};
for (const viewport of VIEWPORTS) {
  await page.setViewportSize({ width: viewport.width, height: viewport.height });
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => done(null))));
  snapshot[viewport.name] = await page.evaluate((matrix) => {
    const result = {};
    for (const entry of matrix) {
      const el = document.getElementById(entry.id);
      if (!el) continue;
      const style = getComputedStyle(el);
      result[entry.id] = Object.fromEntries(
        entry.props.map((prop) => [prop, style.getPropertyValue(prop)])
      );
    }
    return result;
  }, MATRIX);
}

await browser.close();

if (writeMode) {
  mkdirSync(dirname(baselinePath), { recursive: true });
  writeFileSync(baselinePath, JSON.stringify(snapshot, null, 2) + "\n");
  console.log(`wrote ${baselinePath}`);
  process.exit(0);
}

const baseline = JSON.parse(readFileSync(baselinePath, "utf8"));
const differences = [];
for (const viewport of VIEWPORTS) {
  for (const entry of MATRIX) {
    const before = baseline[viewport.name]?.[entry.id];
    const after = snapshot[viewport.name]?.[entry.id];
    if (!before || !after) {
      differences.push(`${viewport.name} ${entry.id}: missing side`);
      continue;
    }
    for (const prop of entry.props) {
      if (before[prop] !== after[prop]) {
        differences.push(
          `${viewport.name} ${entry.id} ${prop}: ${before[prop]} -> ${after[prop]}`
        );
      }
    }
  }
}

if (differences.length) {
  console.error(`computed-style differences (${differences.length}):`);
  for (const line of differences) {
    console.error(`  ${line}`);
  }
  process.exit(1);
}

console.log(`computed-style matrix matches baseline (${VIEWPORTS.length} viewports)`);
