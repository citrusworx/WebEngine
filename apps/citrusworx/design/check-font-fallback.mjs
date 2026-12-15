import { chromium } from "@playwright/test";

const origin = (process.argv[2] ?? "http://127.0.0.1:4174").replace(/\/+$/, "");
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

for (const pattern of ["**fonts.googleapis.com**", "**fonts.gstatic.com**", "**use.typekit.net**"]) {
  await page.route(pattern, (route) => route.abort());
}

const errors = [];
page.on("requestfailed", (request) => errors.push(request.url().slice(0, 60)));

await page.goto(`${origin}/`, { waitUntil: "networkidle" });
await page.waitForTimeout(400);

const result = await page.evaluate(() => {
  const body = document.body;
  const cs = getComputedStyle(body);
  return {
    textLength: (body.innerText ?? "").trim().length,
    fontFamily: cs.fontFamily,
    overflow: document.scrollingElement.scrollWidth - document.scrollingElement.clientWidth,
    h1: document.querySelector("h1")?.getBoundingClientRect().height ?? 0,
    theme: document.documentElement.getAttribute("theme")
  };
});

console.log(JSON.stringify({ ...result, blockedRequests: errors.length, sample: errors.slice(0, 3) }, null, 1));
await browser.close();
