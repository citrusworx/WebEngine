/*
  Generates public/og.png (1200x630) from the site's own stylesheet.

  The card uses the shipped theme, so a change to the palette or type scale
  reaches the social image as well. Run against the dev server so `/src/site.css`
  is served unbuilt.

  Usage: node design/og.mjs [http://127.0.0.1:5173]
*/

import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const designDir = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(designDir, "..", "front", "public", "og.png");
const origin = (process.argv[2] ?? "http://127.0.0.1:5173").replace(/\/+$/, "");

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap" />
    <link rel="stylesheet" href="https://use.typekit.net/iuv1iky.css" />
    <link rel="stylesheet" href="${origin}/src/site.css" />
    <style>
      html, body { width: 1200px; height: 630px; }
      body { margin: 0; background: #121510; color: #F5F6F0; overflow: hidden; }
      .card { position: relative; width: 100%; height: 100%; padding: 64px 72px; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; }
      .rule { position: absolute; left: 72px; top: 0; width: 120px; height: 6px; background: #C8F54A; }
      .brand { display: flex; align-items: center; gap: 16px; }
      .mark { width: 44px; height: 44px; }
      .name { font-family: "korolev-rounded", "Inter", sans-serif; font-weight: 700; font-size: 30px; letter-spacing: -0.01em; }
      h1 { font-family: "korolev-rounded", "Inter", sans-serif; font-weight: 700; font-size: 74px; line-height: 1.02; letter-spacing: -0.03em; margin: 0; max-width: 15ch; }
      .sub { font-family: "Inter", sans-serif; font-size: 23px; line-height: 1.5; color: #B9C2B4; max-width: 38ch; margin: 28px 0 0; }
      .foot { display: flex; justify-content: space-between; align-items: baseline; font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace; font-size: 16px; letter-spacing: 0.14em; text-transform: uppercase; color: #B9C2B4; }
      .foot strong { color: #C8F54A; font-weight: 400; }
    </style>
  </head>
  <body>
    <div class="card">
      <div class="rule"></div>
      <div class="brand">
        <svg class="mark" viewBox="0 0 24 24" aria-hidden="true">
          <rect width="24" height="24" rx="4" fill="#C8F54A" />
          <path d="M20 13.5A6.5 6.5 0 0 1 13.5 20H20Z" fill="#121510" />
        </svg>
        <span class="name">CitrusWorx</span>
      </div>
      <div>
        <h1>Engineering without unnecessary complexity.</h1>
        <p class="sub">Software engines, developer tools and computing technologies, built to be understood.</p>
      </div>
      <div class="foot">
        <span>citrusworx.com</span>
        <span><strong>citrusworx / engineering</strong></span>
      </div>
    </div>
  </body>
</html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
await page.screenshot({ path: out });
await browser.close();
console.log(path.relative(process.cwd(), out));
