import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const repoRoot = "G:/CitrusWorx";

const sites = [
  {
    name: "Sig.js",
    tagline: "Signals, JSX, and a client router for the WebEngine.",
    url: "sigjs.kiwiengine.org",
    accent: "#4937BE",
    mark: "apps/sigjs/front/public/sig-mark.svg",
    out: "apps/sigjs/front/public/og.png"
  },
  {
    name: "Seltzer",
    tagline: "Object routes, ResponseData handlers, and a named request pipeline.",
    url: "seltzer.kiwiengine.org",
    accent: "#0f8f82",
    mark: "apps/seltzer/front/public/seltzer-mark.svg",
    out: "apps/seltzer/front/public/og.png"
  },
  {
    name: "Nectarine",
    tagline: "Write YAML. Ship SQL you can read. No hard-coded SQL in app code.",
    url: "nectarine.kiwiengine.org",
    accent: "#e76f51",
    mark: "apps/nectarine/front/public/nectarine-mark.svg",
    out: "apps/nectarine/front/public/og.png"
  },
  {
    name: "Grapevine",
    tagline: "Validate, plan, and apply a DigitalOcean config in a fixed order.",
    url: "grapevine.kiwiengine.org",
    accent: "#7c3aed",
    mark: "apps/grapevine/front/public/grape-mark.svg",
    out: "apps/grapevine/front/public/og.png"
  }
];

function pageHtml(site) {
  const mark = readFileSync(join(repoRoot, site.mark), "utf8")
    .replace(/<svg([^>]*)width="32" height="32"/, "<svg$1width='56' height='56'")
    .replace(/<svg([^>]*)viewBox=/, "<svg$1width='56' height='56' viewBox=");
  return `<!doctype html>
<html>
  <head>
    <meta charset="UTF-8" />
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body {
        width: 1200px; height: 630px;
        background: #0b0e12; color: #f4f7fa;
        font-family: "Segoe UI", Inter, Arial, sans-serif;
        display: flex; flex-direction: column; justify-content: space-between;
        padding: 68px 72px 60px 88px;
        position: relative; overflow: hidden;
      }
      .accent { position: absolute; inset: 0 auto 0 0; width: 16px; background: ${site.accent}; }
      .glow {
        position: absolute; width: 620px; height: 620px; right: -180px; top: -200px;
        border-radius: 50%; background: ${site.accent}; opacity: 0.18;
      }
      .brand { display: flex; align-items: center; gap: 18px; font-size: 22px; color: #c8d2dc; letter-spacing: 0.08em; text-transform: uppercase; }
      .brand svg { display: block; border-radius: 12px; }
      h1 { font-size: 108px; line-height: 0.98; letter-spacing: -0.035em; }
      p { font-size: 33px; line-height: 1.35; color: #a9b5c1; max-width: 860px; margin-top: 22px; }
      .foot { display: flex; justify-content: space-between; align-items: center; font-size: 21px; color: #7f8c99; }
      .foot strong { color: #c8d2dc; font-weight: 600; }
    </style>
  </head>
  <body>
    <div class="accent"></div>
    <div class="glow"></div>
    <div class="brand">${mark}<span>KiwiEngine</span></div>
    <div>
      <h1>${site.name}</h1>
      <p>${site.tagline}</p>
    </div>
    <div class="foot"><span>${site.url}</span><strong>kiwiengine.org</strong></div>
  </body>
</html>`;
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });

for (const site of sites) {
  await page.setContent(pageHtml(site), { waitUntil: "load" });
  const png = await page.screenshot({ clip: { x: 0, y: 0, width: 1200, height: 630 } });
  writeFileSync(join(repoRoot, site.out), png);
  console.log(`wrote ${site.out} (${png.length} bytes)`);
}

await browser.close();
