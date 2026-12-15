/*
  Content check: the built homepage must agree with the verified product register.

  This is how the page stays honest without turning the page into a template.
  The register (`src/content/products.mjs`) is authoritative; the homepage is
  readable HTML; this script fails the build when they drift.

  Checks:
    1. every verified product's name, version and status appears
    2. every research direction appears
    3. no name from the unverified list appears at all
    4. no placeholder contact address or fabricated date appears

  Usage: node scripts/check-content.mjs   (run after `vite build`)
*/

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { JOURNAL, PRODUCTS, RESEARCH } from "../src/content/products.mjs";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(path.join(appRoot, "dist/index.html"), "utf8");
const text = html.replace(/<[^>]+>/g, " ");

const problems = [];

const missing = (label, value) => {
  if (!html.includes(value)) {
    problems.push(`${label}: expected "${value}" in the homepage`);
  }
};

for (const product of PRODUCTS) {
  missing(`product ${product.id} name`, product.name);
  missing(`product ${product.id} version`, product.version);
  missing(`product ${product.id} status`, product.status);
}

for (const item of RESEARCH) {
  missing(`research "${item.title}"`, item.title);
}

if (JOURNAL.published.length === 0 && !/No articles published yet/i.test(text)) {
  problems.push("journal: no articles exist, so the page must say so");
}

// Names without code or documentation in this repository must not be published.
const UNVERIFIED = [
  "Kiwi Engine",
  "KiwiSys",
  "MEDIAM",
  "KiwiAI",
  "KiwiHome",
  "Citrode",
  "Pulp",
  "Registry",
  "kiwichat",
  "kiwimail",
  "webstore"
];

for (const name of UNVERIFIED) {
  if (text.includes(name)) {
    problems.push(`unverified name published: "${name}"`);
  }
}

// Placeholders and fabricated metadata.
const PLACEHOLDERS = [/example\.com/i, /changeme/i, /lorem ipsum/i, /\bTODO\b/, /placeholder@/i];
for (const pattern of PLACEHOLDERS) {
  if (pattern.test(text)) {
    problems.push(`placeholder content found: ${pattern}`);
  }
}

if (/<time\s+datetime="/i.test(html)) {
  problems.push("journal: a publication date exists but no article has been published");
}

if (problems.length > 0) {
  console.error("Content check failed:");
  for (const problem of problems) {
    console.error(`  - ${problem}`);
  }
  process.exitCode = 1;
} else {
  console.log(
    `Content check passed: ${PRODUCTS.length} products, ${RESEARCH.length} research directions, ${UNVERIFIED.length} unverified names absent.`
  );
}
