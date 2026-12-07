#!/usr/bin/env node
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { brotliCompressSync, gzipSync } from "node:zlib";
import { createRequire } from "node:module";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(repoRoot, "libraries", "juice", "dist");
const require = createRequire(join(repoRoot, "package.json"));
const postcss = require("postcss");

const json = process.argv.includes("--json");
const css = readFileSync(join(dist, "index.css"), "utf8");
const root = postcss.parse(css);

const bytes = (value) => Buffer.byteLength(value);
const kb = (value) => `${(value / 1024).toFixed(0)} KB`;
const mb = (value) => `${(value / 1048576).toFixed(2)} MB`;

const family = /^\[(gap|padding|margin|width|height)(X|Y)?="/;
let rules = 0;
let mediaRules = 0;
let mediaBytes = 0;
const families = new Map();
const duplicateBodies = new Map();

root.walkRules((rule) => {
  rules += 1;
  const text = rule.toString();
  const inMedia = Boolean(
    rule.parent && rule.parent.type === "atrule" && rule.parent.name === "media"
  );
  if (inMedia) {
    mediaRules += 1;
    mediaBytes += text.length;
  }
  const match = rule.selector.match(family);
  if (match) {
    const key = match[1] + (match[2] ?? "");
    families.set(key, (families.get(key) ?? 0) + text.length);
  }
  const body = rule.selector + "{" + rule.nodes.map((node) => node.toString()).join(";") + "}";
  duplicateBodies.set(body, (duplicateBodies.get(body) ?? 0) + 1);
});

const duplicates = [...duplicateBodies.values()]
  .filter((count) => count > 1)
  .reduce((sum, count) => sum + count - 1, 0);

const themes = readdirSync(join(dist, "themes"))
  .filter((name) => name.endsWith(".css"))
  .map((name) => {
    const themeCss = readFileSync(join(dist, "themes", name), "utf8");
    return { name, raw: bytes(themeCss), gzip: gzipSync(Buffer.from(themeCss)).length };
  })
  .sort((a, b) => b.raw - a.raw);

const report = {
  generatedAt: new Date().toISOString(),
  index: {
    raw: bytes(css),
    gzip: gzipSync(Buffer.from(css)).length,
    brotli: brotliCompressSync(Buffer.from(css)).length,
    rules,
    mediaRules,
    mediaBytes,
    duplicates
  },
  families: Object.fromEntries(
    [...families.entries()].sort((a, b) => b[1] - a[1])
  ),
  themes
};

if (json) {
  console.log(JSON.stringify(report, null, 2));
  process.exit(0);
}

console.log("Juice shipped size");
console.log(`  raw       ${mb(report.index.raw)}`);
console.log(`  gzip      ${kb(report.index.gzip)}`);
console.log(`  brotli    ${kb(report.index.brotli)}`);
console.log(`  rules     ${report.index.rules.toLocaleString()}`);
console.log(
  `  in @media ${report.index.mediaRules.toLocaleString()} (${mb(report.index.mediaBytes)})`
);
console.log(`  duplicate rule bodies ${report.index.duplicates.toLocaleString()}`);
console.log("families:");
for (const [key, value] of Object.entries(report.families)) {
  console.log(`  ${key.padEnd(10)} ${mb(value)}`);
}
console.log(`themes: ${report.themes.length} files, largest ${mb(report.themes[0]?.raw ?? 0)}`);
