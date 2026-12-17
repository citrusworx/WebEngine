/*
  Content and link check for the built site.

  Runs after `vite build` and verifies, across every built page:

    1. metadata: title, description matches the route table, canonical unless noindex
    2. one h1 per page, no duplicate ids
    3. the products page carries every catalog entry's name, version and status
       inside that entry's own block
    4. the research page carries every direction
    5. VISION names appear only inside research/planned regions, matched as words
    6. no placeholder copy, no fabricated publication dates
    7. every internal link and fragment resolves to a file and an id in dist/

  Publication model: a technology in VISION (stated direction) may be named only
  where it is labelled as direction; a published package must appear in the
  products page with its own version and status.

  Usage: node scripts/check-content.mjs
*/

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CATALOG, JOURNAL, RESEARCH, VISION } from "../src/content/products.mjs";
import { loadEntries, REQUIRED_FIELDS } from "./journal.mjs";
import { FOOTER_GROUPS, NAV, PAGES } from "../src/site.config.mjs";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const journalEntries = loadEntries(path.resolve(appRoot, "../content/journal"));
const distDir = path.join(appRoot, "dist");

const problems = [];
const fail = (message) => problems.push(message);

const fileFor = (routePath) =>
  routePath === "/"
    ? path.join(distDir, "index.html")
    : path.join(distDir, routePath.replace(/^\/|\/$/g, ""), "index.html");

const read = (routePath) => {
  const file = fileFor(routePath);
  if (!existsSync(file)) {
    fail(`missing page ${routePath}`);
    return null;
  }
  return readFileSync(file, "utf8");
};

const textOf = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

/** Every `data-publication` region in a page, as HTML. */
const regionsOf = (html, name) => {
  const marker = `data-publication="${name}"`;
  const out = [];
  let from = 0;
  for (;;) {
    const open = html.indexOf(marker, from);
    if (open === -1) return out;
    const start = html.lastIndexOf("<section", open);
    const end = html.indexOf("</section>", open);
    if (end === -1) return out;
    out.push(html.slice(start, end));
    from = end;
  }
};

const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const pages = new Map();
for (const page of PAGES) {
  const html = read(page.path);
  if (html) pages.set(page.path, html);
}

// 1. Metadata, 2. one h1 and no duplicate ids
for (const [routePath, html] of pages) {
  const config = PAGES.find((page) => page.path === routePath);
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1]?.trim();
  const description = html.match(/name="description"\s+content="([^"]*)"/)?.[1]?.trim();
  const noindex = /name="robots"[^>]*noindex/i.test(html);
  const canonical = /rel="canonical"/.test(html);
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;

  if (!title) fail(`${routePath}: no title`);
  if (!description) fail(`${routePath}: no meta description`);
  if (description && config && description !== config.description) {
    fail(`${routePath}: meta description drifts from site.config.mjs`);
  }
  if (!noindex && !canonical) fail(`${routePath}: no canonical link`);
  if (h1 !== 1) fail(`${routePath}: ${h1} h1 elements`);

  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
  if (duplicates.length > 0) {
    fail(`${routePath}: duplicate ids ${[...new Set(duplicates)].join(", ")}`);
  }
}

// 3. Products page carries each entry inside its own block
const productsHtml = pages.get("/products/") ?? "";
if (!productsHtml) {
  fail("products page missing");
} else {
  for (const entry of CATALOG) {
    const anchor = productsHtml.indexOf(`id="${entry.id}"`);
    if (anchor === -1) {
      fail(`products page: no block for ${entry.id}`);
      continue;
    }
    const next = productsHtml.indexOf('<article id="', anchor + 1);
    const block = productsHtml.slice(anchor, next === -1 ? productsHtml.length : next);
    if (!block.includes(entry.name)) fail(`products page: ${entry.id} block lacks its name`);
    if (!block.includes(entry.version)) fail(`products page: ${entry.id} block lacks ${entry.version}`);
    if (!block.includes(entry.status)) fail(`products page: ${entry.id} block lacks status ${entry.status}`);
    if (entry.npmVersion && entry.npmVersion !== entry.version && !block.includes(entry.version)) {
      fail(`products page: ${entry.id} block lacks workspace version ${entry.version}`);
    }
  }
  for (const entry of CATALOG) {
    if (entry.npmVersion && entry.npmVersion !== entry.version && !productsHtml.includes(entry.npmVersion)) {
      fail(`products page: ${entry.id} npm version ${entry.npmVersion} is not shown`);
    }
  }
}

// 4. Research directions on the research page
const researchHtml = pages.get("/research/") ?? "";
for (const item of RESEARCH) {
  if (!researchHtml.includes(item.title)) {
    fail(`research page: "${item.title}" is missing`);
  }
}

// 4b. The navigation and footer contract matches the route table exports.
const homeHtml = pages.get("/") ?? "";
for (const item of NAV) {
  if (!homeHtml.includes(`href="${item.href}"`)) {
    fail(`nav: "${item.label}" (${item.href}) is not in the rendered navigation`);
  }
}
for (const group of FOOTER_GROUPS) {
  for (const link of group.links) {
    if (!homeHtml.includes(`href="${link.href}"`)) {
      fail(`footer: "${link.label}" (${link.href}) is not in the rendered footer`);
    }
  }
}

// 5. VISION names only in labelled regions; 6. placeholders and dates
const PLACEHOLDERS = [/example\.com/i, /changeme/i, /lorem ipsum/i, /\bTODO\b/, /placeholder@/i];

for (const [routePath, html] of pages) {
  const text = textOf(html);
  const allowed = textOf([...regionsOf(html, "research"), ...regionsOf(html, "planned")].join(" "));

  for (const name of VISION) {
    const pattern = new RegExp(`\\b${escape(name)}\\b`, "i");
    if (pattern.test(text) && !pattern.test(allowed)) {
      fail(`${routePath}: vision name "${name}" outside a research or planned region`);
    }
  }

  for (const pattern of PLACEHOLDERS) {
    if (pattern.test(text)) fail(`${routePath}: placeholder content (${pattern})`);
  }

  if (journalEntries.length === 0 && /<time\s+datetime="/i.test(html)) {
    fail(`${routePath}: a publication date exists but no article has been published`);
  }
}

// 6b. Any future journal entry has the fields the page is built to render.
for (const entry of JOURNAL.published) {
  for (const field of JOURNAL.requiredFields) {
    if (!entry[field]) {
      fail(`journal: entry ${entry.slug ?? "(no slug)"} is missing "${field}"`);
    }
  }
}

// 6c. Published articles must appear on the journal page.
const journalHtml = pages.get("/journal/") ?? "";
for (const entry of JOURNAL.published) {
  if (entry.title && !journalHtml.includes(entry.title)) {
    fail(`journal page: "${entry.title}" is not rendered`);
  }
}

// 7. Internal links and fragments resolve
const links = [];
for (const [routePath, html] of pages) {
  for (const match of html.matchAll(/href="(\/[^"]*)"/g)) {
    links.push({ from: routePath, href: match[1] });
  }
}

const targetFile = (href) => {
  const [rawPath, fragment = ""] = href.split("#");
  const clean = rawPath.replace(/\/+$/, "");
  const file =
    clean === ""
      ? path.join(distDir, "index.html")
      : /\.[a-z0-9]+$/i.test(clean)
        ? path.join(distDir, clean)
        : path.join(distDir, clean, "index.html");
  return { file, fragment };
};

for (const { href } of links) {
  const { file, fragment } = targetFile(href);
  if (!existsSync(file)) {
    fail(`broken internal link: ${href}`);
    continue;
  }
  if (fragment && file.endsWith(".html")) {
    const target = readFileSync(file, "utf8");
    if (!new RegExp(`\\sid="${escape(fragment)}"`).test(target)) {
      fail(`broken fragment: ${href} (no id "${fragment}")`);
    }
  }
}

if (problems.length > 0) {
  console.error("Content check failed:");
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exitCode = 1;
} else {
  const unique = new Set(links.map((link) => link.href));
  console.log(
    `Content check passed: ${pages.size} pages, ${CATALOG.length} catalog entries, ${RESEARCH.length} research directions, ${unique.size} internal links and fragments resolved, ${VISION.length} direction names confined.`
  );
}
