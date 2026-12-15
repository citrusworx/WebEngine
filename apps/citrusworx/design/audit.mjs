/*
  Structural accessibility audit for the built site.

  Not a WCAG conformance test. It establishes what can be checked
  deterministically from the rendered DOM, on every page:

    document language, one h1, one main, landmarks, heading order,
    accessible names, illustration alternatives, image alt, table scopes,
    positive tabindex.

  The homepage additionally gets the skip-link, keyboard and no-JavaScript
  checks. Contrast is verified separately by verify-theme.mjs.

  Usage: node design/audit.mjs http://127.0.0.1:5173/
*/

import { chromium } from "@playwright/test";

const origin = (process.argv[2] ?? "http://127.0.0.1:5173/").replace(/\/+$/, "");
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

const results = [];
const check = (scope, name, ok, detail = "") => results.push({ scope, name, ok, detail });

const browser = await chromium.launch();

for (const route of ROUTES) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${origin}${route}`, { waitUntil: "networkidle" });

  const data = await page.evaluate(() => {
    const text = (el) => (el.textContent ?? "").trim();
    const name = (el) =>
      (
        el.getAttribute("aria-label") ??
        el
          .getAttribute("aria-labelledby")
          ?.split(" ")
          .map((id) => document.getElementById(id)?.textContent ?? "")
          .join(" ") ??
        text(el)
      ).trim();

    const headings = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((el) => ({
      level: Number(el.tagName[1]),
      text: text(el).slice(0, 50)
    }));

    const interactive = [...document.querySelectorAll("a[href], button, input, select, textarea")].map((el) => ({
      name: name(el),
      hidden: !el.offsetParent && getComputedStyle(el).position !== "fixed"
    }));

    return {
      lang: document.documentElement.getAttribute("lang"),
      h1: headings.filter((h) => h.level === 1).length,
      headings,
      main: document.querySelectorAll("main").length,
      nav: document.querySelectorAll("nav").length,
      footer: document.querySelectorAll("footer").length,
      unnamed: interactive.filter((el) => !el.hidden && el.name.length === 0).length,
      svgUnlabelled: [...document.querySelectorAll('svg[role="img"]')].filter(
        (el) => !el.getAttribute("aria-labelledby") && !el.getAttribute("aria-label")
      ).length,
      imagesNoAlt: [...document.querySelectorAll("img")].filter((el) => el.getAttribute("alt") === null).length,
      tablesNoScope: [...document.querySelectorAll("table")].filter((t) => t.querySelectorAll("th[scope]").length === 0).length,
      positiveTabindex: [...document.querySelectorAll("[tabindex]")].filter(
        (el) => Number(el.getAttribute("tabindex")) > 0
      ).length
    };
  });

  check(route, "language set", data.lang === "en", String(data.lang));
  check(route, "one h1", data.h1 === 1, `${data.h1}`);
  check(route, "one main", data.main === 1, `${data.main}`);
  check(route, "nav and footer landmarks", data.nav >= 1 && data.footer === 1, `${data.nav}/${data.footer}`);
  check(route, "controls named", data.unnamed === 0, `${data.unnamed} unnamed`);
  check(route, "illustrations labelled", data.svgUnlabelled === 0, `${data.svgUnlabelled}`);
  check(route, "images have alt", data.imagesNoAlt === 0, `${data.imagesNoAlt}`);
  check(route, "tables scoped", data.tablesNoScope === 0, `${data.tablesNoScope}`);
  check(route, "no positive tabindex", data.positiveTabindex === 0, `${data.positiveTabindex}`);

  const skips = [];
  let previous = 0;
  for (const heading of data.headings) {
    if (previous && heading.level > previous + 1) {
      skips.push(`h${previous}→h${heading.level}: ${heading.text}`);
    }
    previous = heading.level;
  }
  check(route, "heading order", skips.length === 0, skips.slice(0, 2).join("; "));

  if (route === "/") {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.keyboard.press("Tab");
    await page.waitForTimeout(250);
    const focus = await page.evaluate(() => {
      const el = document.activeElement;
      const style = el ? getComputedStyle(el) : null;
      const rect = el?.getBoundingClientRect();
      return {
        isSkip: el?.hasAttribute("skip-link") ?? false,
        outlineStyle: style?.outlineStyle,
        outlineWidth: style?.outlineWidth,
        top: rect ? Math.round(rect.top) : null
      };
    });
    check(route, "first Tab reaches skip link", focus.isSkip);
    check(route, "skip link visible on focus", (focus.top ?? -1) >= 0, `top=${focus.top}`);
    check(
      route,
      "focus ring visible",
      focus.outlineStyle !== "none" && parseFloat(focus.outlineWidth ?? "0") > 0,
      `${focus.outlineWidth} ${focus.outlineStyle}`
    );
  }

  await page.close();
}

// No-JavaScript document, checked once.
{
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(`${origin}/`, { waitUntil: "domcontentloaded" });
  const noJs = await page.evaluate(() => ({
    textLength: (document.body.innerText ?? "").trim().length,
    routes: [...new Set([...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")).filter((h) => h?.startsWith("/")))],
    theme: document.documentElement.getAttribute("theme"),
    visibleToggles: [...document.querySelectorAll("[data-mode-toggle]")].filter((el) => !el.hidden).length
  }));
  check("/", "content without JS", noJs.textLength > 1500, `${noJs.textLength} chars`);
  check("/", "routes without JS", noJs.routes.length >= 6, `${noJs.routes.length}`);
  check("/", "theme without JS", noJs.theme === "citrusworx" || noJs.theme === "citrusworx-dark", String(noJs.theme));
  check("/", "JS-only controls hidden", noJs.visibleToggles === 0, `${noJs.visibleToggles}`);
  await context.close();
}

await browser.close();

let failed = 0;
for (const result of results) {
  if (!result.ok) failed += 1;
  console.log(`${result.ok ? "ok  " : "FAIL"} ${result.scope.padEnd(14)} ${result.name}${result.detail ? `  (${result.detail})` : ""}`);
}

console.log(
  failed === 0
    ? `\nStructural audit passed on ${ROUTES.length} pages. Not a WCAG conformance claim: contrast pairs are verified separately and manual keyboard/screen-reader review is still required.`
    : `\n${failed} structural check(s) failed.`
);

process.exitCode = failed === 0 ? 0 : 1;
