/*
  Generates `front/public/og.png` (1200x630) from the committed dark theme.

  The card reads the same `--jx-*` tokens the site ships, so a palette change
  reaches the social image. No new dependency: this uses the repository-level
  Playwright package, like `apps/citrusworx/design/og.mjs`.

  Usage: node design/og.mjs
*/

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const designDir = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(designDir, "..");
const themeFile = path.join(appRoot, "front/src/generated/kiwiengine-dark-theme.css");
const out = path.join(appRoot, "front/public/og.png");

const theme = readFileSync(themeFile, "utf8");
const token = (name, fallback) =>
  theme.match(new RegExp(`${name}:\\s*(#[0-9A-Fa-f]{6});`))?.[1] ?? fallback;

const page = token("--jx-page", "#121510");
const heading = token("--jx-heading", "#F7F8F2");
const text = token("--jx-text", "#E3E7DC");
const muted = token("--jx-text-muted", "#B9C2B4");
const accent = token("--jx-accent", "#3DDC84");

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      html, body { width: 1200px; height: 630px; }
      body {
        background: ${page};
        color: ${text};
        font-family: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        overflow: hidden;
      }
      .card {
        position: relative;
        width: 100%;
        height: 100%;
        padding: 64px 72px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
      }
      .rule { position: absolute; left: 72px; top: 0; width: 148px; height: 6px; background: ${accent}; }
      .brand { display: flex; align-items: center; gap: 18px; }
      .mark { width: 48px; height: 48px; }
      .name { font-size: 31px; font-weight: 700; letter-spacing: -0.01em; color: ${heading}; }
      h1 {
        font-size: 76px;
        line-height: 1.01;
        letter-spacing: -0.035em;
        font-weight: 700;
        max-width: 15ch;
        color: ${heading};
      }
      .sub {
        font-size: 24px;
        line-height: 1.45;
        color: ${muted};
        max-width: 40ch;
        margin-top: 26px;
      }
      .rail { display: flex; gap: 10px; margin-top: 34px; }
      .rail span { height: 4px; flex: 1; background: ${accent}; opacity: 0.85; }
      .rail span:last-child { background: ${muted}; opacity: 0.5; }
      .foot {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
        font-size: 16px;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: ${muted};
      }
      .foot strong { color: ${accent}; font-weight: 400; }
    </style>
  </head>
  <body>
    <div class="card">
      <div class="rule"></div>
      <div class="brand">
        <svg class="mark" viewBox="0 0 24 24" aria-hidden="true">
          <rect width="24" height="24" rx="5" fill="${accent}" />
          <path d="M20 13.5A6.5 6.5 0 0 1 13.5 20H20Z" fill="${page}" />
        </svg>
        <span class="name">KiwiEngine</span>
      </div>
      <div>
        <h1>Five libraries. One engine.</h1>
        <p class="sub">Attribute-first UI, signals, HTTP, data and infrastructure, ordered by a WebEngine scaffold.</p>
        <div class="rail" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
      </div>
      <div class="foot">
        <span>web.kiwiengine.org</span>
        <span><strong>citrusworx / webengine</strong></span>
      </div>
    </div>
  </body>
</html>`;

const browser = await chromium.launch();
const pageInstance = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  deviceScaleFactor: 1
});
await pageInstance.setContent(html, { waitUntil: "load" });
await pageInstance.evaluate(() => document.fonts.ready);
await pageInstance.waitForTimeout(150);
await pageInstance.screenshot({ path: out });
await browser.close();
console.log(path.relative(process.cwd(), out));
