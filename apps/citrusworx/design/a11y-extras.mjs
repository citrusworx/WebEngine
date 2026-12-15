/*
  Phase 6.1 — remaining accessibility checks that a browser can perform.

  Keyboard traversal, focus visibility, demo and mobile-navigation operation,
  200 % zoom, 400 % reflow, forced colours and reduced motion. These are engine
  emulations, not assistive-technology sessions.

  Usage: node design/a11y-extras.mjs http://127.0.0.1:4174
*/

import { chromium } from "@playwright/test";

const origin = (process.argv[2] ?? "http://127.0.0.1:4174").replace(/\/+$/, "");
const browser = await chromium.launch();
const results = [];
const check = (name, ok, detail = "") => results.push({ name, ok, detail });

// --- Keyboard traversal --------------------------------------------------
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${origin}/`, { waitUntil: "networkidle" });

  const stops = [];
  for (let i = 0; i < 12; i += 1) {
    await page.keyboard.press("Tab");
    await page.waitForTimeout(40);
    stops.push(
      await page.evaluate(() => {
        const el = document.activeElement;
        const style = getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        return {
          tag: el.tagName.toLowerCase(),
          name: (el.getAttribute("aria-label") ?? el.textContent ?? "").trim().slice(0, 40),
          outline: `${style.outlineWidth} ${style.outlineStyle}`,
          top: Math.round(rect.top),
          fixed: style.position === "fixed",
          inViewport: rect.top >= -1 && rect.top < window.innerHeight
        };
      })
    );
  }

  check("first Tab stop is the skip link", stops[0].tag === "a" && stops[0].name.startsWith("Skip"));
  check(
    "all sampled stops show a focus ring",
    stops.every((stop) => stop.outline.split(" ")[1] !== "none" && parseFloat(stop.outline) > 0),
    stops.map((stop) => stop.outline).join(" | ")
  );
  check(
    "every focused element is scrolled into view",
    stops.filter((stop) => !stop.fixed).every((stop) => stop.inViewport),
    stops
      .filter((stop) => !stop.fixed && !stop.inViewport)
      .map((stop) => `${stop.tag}:${stop.name} top=${stop.top}`)
      .join(", ")
  );

  // Juice demonstration: focus the toggle by keyboard and operate it.
  const toggle = page.locator("[data-demo-tone]");
  await toggle.focus();
  const before = await page.locator("#juice-demo article").getAttribute("surfaceTone");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(120);
  const after = await page.locator("#juice-demo article").getAttribute("surfaceTone");
  const announced = await page.locator("[data-demo-state]").textContent();
  check("demo toggle works from the keyboard", before !== after, `${before} → ${after}`);
  check("demo state label matches the render", announced.includes(after));

  await page.close();
}

// --- Mobile navigation by keyboard ---------------------------------------
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(`${origin}/`, { waitUntil: "networkidle" });

  const opener = page.locator('nav[type="mobile"]').first();
  await opener.focus();
  const expandedBefore = await opener.getAttribute("aria-expanded");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  const open = await page.evaluate(() => {
    const sidebar = document.querySelector('nav[type="sidebar"]');
    return {
      hidden: sidebar?.hidden,
      expanded: document.querySelector('nav[type="mobile"]')?.getAttribute("aria-expanded"),
      focusedInside: sidebar?.contains(document.activeElement) ?? false
    };
  });

  check("mobile menu opens from the keyboard", open.hidden === false && open.expanded === "true");

  // A disclosure menu does not have to take focus; the next Tab must reach it.
  await page.keyboard.press("Tab");
  await page.waitForTimeout(150);
  const reachable = await page.evaluate(() => {
    const sidebar = document.querySelector('nav[type="sidebar"]');
    return sidebar?.contains(document.activeElement) ?? false;
  });
  check("Tab after opening reaches the menu links", reachable);

  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  const closed = await page.evaluate(() => {
    const sidebar = document.querySelector('nav[type="sidebar"]');
    return {
      hidden: sidebar?.hidden,
      expanded: document.querySelector('nav[type="mobile"]')?.getAttribute("aria-expanded"),
      focusReturned: document.activeElement?.getAttribute("aria-label") === "Open menu"
    };
  });

  check("Escape closes the menu", closed.hidden === true && closed.expanded === "false");
  check("focus returns to the opener", closed.focusReturned);

  // Theme control inside the reopened menu, reached by keyboard.
  await opener.focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(250);
  const themeButton = page.locator('[data-mode-toggle]:visible').first();
  const hasToggle = await themeButton.count();
  let themeChanged = false;
  if (hasToggle) {
    const before = await page.evaluate(() => document.documentElement.getAttribute("theme"));
    await themeButton.focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(150);
    themeChanged = (await page.evaluate(() => document.documentElement.getAttribute("theme"))) !== before;
  }
  check("theme control reachable on mobile by keyboard", themeChanged);

  await page.close();
}

// --- Zoom and reflow -----------------------------------------------------
for (const [label, viewport, dsf] of [
  ["200% zoom (1280×1024 at 2x device scale)", { width: 640, height: 512 }, 2],
  ["400% reflow (320 CSS px)", { width: 320, height: 480 }, 1]
]) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: dsf });
  const page = await context.newPage();
  for (const route of ["/", "/products/", "/design/"]) {
    await page.goto(`${origin}${route}`, { waitUntil: "networkidle" });
    const state = await page.evaluate(() => ({
      overflow: document.scrollingElement.scrollWidth - document.scrollingElement.clientWidth,
      text: (document.body.innerText ?? "").trim().length,
      h1: document.querySelector("h1")?.getBoundingClientRect().width ?? 0
    }));
    check(`${label} ${route} no horizontal overflow`, state.overflow <= 0, `overflow=${state.overflow}`);
    check(`${label} ${route} content present`, state.text > 800, `${state.text} chars`);
  }
  await context.close();
}

// --- Forced colours ------------------------------------------------------
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, forcedColors: "active" });
  const page = await context.newPage();
  await page.goto(`${origin}/`, { waitUntil: "networkidle" });
  const state = await page.evaluate(() => {
    const nav = document.querySelector("#site-nav");
    const button = document.querySelector("[data-mode-toggle]");
    return {
      text: (document.body.innerText ?? "").trim().length,
      navBg: nav ? getComputedStyle(nav).backgroundColor : null,
      buttonVisible: button ? button.offsetParent !== null : false,
      overflow: document.scrollingElement.scrollWidth - document.scrollingElement.clientWidth
    };
  });
  check("forced colours: content present", state.text > 3000, `${state.text} chars`);
  check("forced colours: no overflow", state.overflow <= 0);
  check("forced colours: theme control visible", state.buttonVisible);
  await context.close();
}

// --- Reduced motion ------------------------------------------------------
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(`${origin}/`, { waitUntil: "networkidle" });
  const transitions = await page.evaluate(() => {
    const skip = document.querySelector("[skip-link]");
    const style = skip ? getComputedStyle(skip) : null;
    return style ? { duration: style.transitionDuration, property: style.transitionProperty } : null;
  });
  check(
    "reduced motion disables the skip-link transition",
    transitions !== null && parseFloat(transitions.duration) === 0,
    JSON.stringify(transitions)
  );
  await context.close();
}

await browser.close();

let failed = 0;
for (const result of results) {
  if (!result.ok) failed += 1;
  console.log(`${result.ok ? "ok  " : "FAIL"} ${result.name}${result.detail ? `  (${result.detail})` : ""}`);
}
console.log(
  `\n${failed === 0 ? "All browser-performable accessibility checks passed." : `${failed} check(s) failed.`} A screen-reader session, OS-level forced colours and physical zooming remain human validation.`
);
process.exitCode = failed === 0 ? 0 : 1;
