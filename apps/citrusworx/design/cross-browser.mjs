/*
  Cross-browser check: Chromium, Firefox, WebKit.

  Checks production pages for load status, console errors, layout overflow,
  theme initialisation, font loading, and the theme control actually toggling.
  Emulated engines, not physical devices.

  Usage: node design/cross-browser.mjs http://127.0.0.1:4174
*/

import { chromium, firefox, webkit } from "@playwright/test";

const origin = (process.argv[2] ?? "http://127.0.0.1:4174").replace(/\/+$/, "");
const ROUTES = ["/", "/products/", "/webengine/", "/design/"];
const VIEWPORTS = [
  { name: "1440", width: 1440, height: 900 },
  { name: "390", width: 390, height: 844 }
];

const engines = [
  ["chromium", chromium],
  ["firefox", firefox],
  ["webkit", webkit]
];

const failures = [];

for (const [name, engine] of engines) {
  let browser;
  try {
    browser = await engine.launch();
  } catch (error) {
    console.log(`${name}: NOT TESTED (${String(error).split("\n")[0]})`);
    continue;
  }
  const version = browser.version();
  console.log(`\n${name} ${version}`);

  for (const route of ROUTES) {
    for (const viewport of VIEWPORTS) {
      const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height } });
      const page = await context.newPage();
      const errors = [];
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text().slice(0, 120));
      });
      page.on("pageerror", (error) => errors.push(String(error).slice(0, 120)));

      const response = await page.goto(`${origin}${route}`, { waitUntil: "networkidle" });
      await page.waitForTimeout(250);

      const before = await page.evaluate(() => ({
        theme: document.documentElement.getAttribute("theme"),
        h1: document.querySelector("h1")?.textContent?.trim() ?? "",
        overflow: document.scrollingElement.scrollWidth - document.scrollingElement.clientWidth,
        fonts: document.fonts.status,
        navLinks: document.querySelectorAll("nav a[href]").length
      }));

      let toggled = null;
      let toggle = page.locator("[data-mode-toggle]:visible").first();
      if (!(await toggle.count())) {
        const opener = page.locator('nav[type="mobile"]').first();
        if (await opener.count()) {
          await opener.click();
          await page.waitForTimeout(250);
        }
        toggle = page.locator("[data-mode-toggle]:visible").first();
      }
      if (await toggle.count()) {
        await toggle.click();
        await page.waitForTimeout(150);
        toggled = await page.evaluate(() => ({
          theme: document.documentElement.getAttribute("theme"),
          pressed: document.querySelector("[data-mode-toggle]")?.getAttribute("aria-pressed")
        }));
      }

      const ok =
        (response?.status() ?? 0) === 200 &&
        before.h1.length > 0 &&
        before.overflow <= 0 &&
        errors.length === 0 &&
        toggled !== null &&
        toggled.theme !== before.theme &&
        toggled.pressed === "true";

      if (!ok) {
        failures.push({ engine: name, route, viewport: viewport.name, before, toggled, errors, status: response?.status() });
      }

      console.log(
        `  ${route.padEnd(12)} ${viewport.name.padEnd(5)} ${ok ? "ok  " : "FAIL"} h1=${before.h1 ? "yes" : "NO"} overflow=${before.overflow} fonts=${before.fonts} errors=${errors.length} toggle=${toggled ? toggled.theme : "missing"}`
      );

      await context.close();
    }
  }

  await browser.close();
}

console.log(`\n${failures.length === 0 ? "Cross-browser checks passed." : `${failures.length} cross-browser failure(s).`}`);
if (failures.length > 0) {
  console.log(JSON.stringify(failures.slice(0, 5), null, 2));
}
process.exitCode = failures.length === 0 ? 0 : 1;
