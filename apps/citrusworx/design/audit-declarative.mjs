/*
  Declarative audit: which attributes the application markup actually uses, and
  whether each one is a Juice attribute, a native HTML/SVG attribute, or
  something unrecognised.

  Juice attribute names are derived from the installed stylesheet's selectors,
  not from memory. Unknown names are reported for manual review — an unknown is
  a question, not automatically a defect.

  Usage: node design/audit-declarative.mjs
*/

import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const designDir = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(designDir, "..");
const frontDir = path.join(appRoot, "front");
const juiceCss = path.resolve(appRoot, "..", "..", "libraries", "juice", "dist", "index.css");
const themeCss = path.join(appRoot, "front", "src", "generated", "citrusworx-theme.css");

const JUICE = new Set();
const THEME = new Set();
for (const file of [juiceCss, themeCss]) {
  const css = readFileSync(file, "utf8");
  const target = file === juiceCss ? JUICE : THEME;
  for (const match of css.matchAll(/\[([a-zA-Z][\w-]*)(?:[~|^$*]?=|\])/g)) {
    target.add(match[1]);
  }
}

const NATIVE = new Set(
  `id class style title lang dir hidden tabindex role slot part is
   href src alt srcset sizes width height for name value type placeholder rows cols
   accept action method enctype novalidate form target rel download hreflang media
   scope colspan rowspan headers abbr datetime cite start reversed
   aria-label aria-labelledby aria-describedby aria-hidden aria-current aria-expanded
   aria-pressed aria-checked aria-selected aria-valuenow aria-valuemin aria-valuemax
   aria-controls aria-live aria-busy aria-disabled aria-required aria-invalid aria-describedby
   xmlns viewBox preserveAspectRatio focusable x y x1 y1 x2 y2 cx cy r rx ry
   d points transform fill fill-opacity stroke stroke-width stroke-opacity stroke-linecap
   stroke-linejoin stroke-dasharray stroke-miterlimit font-size font-family font-weight
   letter-spacing text-anchor dominant-baseline opacity offset stop-color
   version charset http-equiv content property crossorigin referrerpolicy`.split(/\s+/)
);

const walk = (dir, out = []) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", "dist", "dist-clean"].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    entry.isDirectory() ? walk(full, out) : out.push(full);
  }
  return out;
};

const files = walk(frontDir).filter((file) => file.endsWith(".html"));
const usage = new Map();
const byFile = new Map();
const classes = [];
const inlineStyles = [];
const dataAttrs = new Map();

for (const file of files) {
  const html = readFileSync(file, "utf8").replace(/<!--[\s\S]*?-->/g, "");
  const relative = path.relative(frontDir, file).split(path.sep).join("/");
  const seen = new Set();

  for (const tag of html.matchAll(/<([a-zA-Z][\w-]*)((?:\s+[^<>]*?)?)\/?>/g)) {
    const attrs = tag[2] ?? "";
    for (const attr of attrs.matchAll(/([:\w-]+)(?:\s*=\s*"([^"]*)")?/g)) {
      const name = attr[1];
      if (!name || name === tag[1]) continue;
      usage.set(name, (usage.get(name) ?? 0) + 1);
      seen.add(name);
      if (name === "class") classes.push(`${relative}: ${attr[2] ?? ""}`);
      if (name === "style") inlineStyles.push(`${relative}: ${attr[2] ?? ""}`);
      if (name.startsWith("data-")) dataAttrs.set(name, (dataAttrs.get(name) ?? 0) + 1);
    }
  }
  byFile.set(relative, [...seen].sort());
}

const unknown = [...usage.keys()]
  .filter((name) => !JUICE.has(name) && !THEME.has(name) && !NATIVE.has(name) && !name.startsWith("aria-"))
  .sort();

const juiceUsed = [...usage.keys()].filter((name) => JUICE.has(name)).sort();

console.log(`Files scanned: ${files.length}`);
console.log(`Distinct attributes: ${usage.size}`);
console.log(`Theme-provided attributes used: ${[...usage.keys()].filter((name) => THEME.has(name) && !JUICE.has(name)).sort().join(", ") || "(none)"}`);
console.log(`Juice attributes used: ${juiceUsed.length}`);
console.log(`  ${juiceUsed.join(", ")}`);
console.log(`Unknown attributes (not Juice, not native): ${unknown.length}`);
console.log(`  ${unknown.join(", ") || "(none)"}`);
console.log(`class attributes: ${classes.length}`);
classes.slice(0, 5).forEach((entry) => console.log(`  ${entry}`));
console.log(`inline style attributes: ${inlineStyles.length}`);
inlineStyles.slice(0, 5).forEach((entry) => console.log(`  ${entry}`));
console.log("data-* hooks:");
for (const [name, count] of [...dataAttrs].sort()) {
  console.log(`  ${name} × ${count}`);
}

console.log("\nAttributes per page (files with page-specific markup):");
for (const [file, attrs] of [...byFile].sort()) {
  if (!file.endsWith(".html")) continue;
  const nonStandard = attrs.filter((name) => !NATIVE.has(name) && !name.startsWith("aria-"));
  console.log(`  ${file.padEnd(34)} ${nonStandard.length} presentational: ${nonStandard.slice(0, 12).join(", ")}`);
}
