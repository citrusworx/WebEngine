/*
  Checks the committed KiwiEngine themes against the pairs the design system
  actually uses. Reads the generated CSS and the app extension (not the YAML),
  so it measures what the browser will receive.

  Five things are enforced:
    1. the ink ladder reads soft < muted < body < heading on the page
    2. every fixed text/background pair the site uses clears WCAG AA (4.5)
    3. every deep surface has a focus ring that clears 3:1 against that surface
    4. the measured table in `design/README.md` matches the pairs it documents
    5. the ratio claims in `front/specimen.html` match the pairs they document

  Checks 4 and 5 are the guard against hand-copied measurements. The tables
  are human-facing records and stay; this script recomputes each documented
  pair and fails when the prose and the tokens disagree beyond `TOLERANCE`.

  Values must stay literal hex or a resolvable var(...) for this check to see
  them. The focus-ring check resolves `--kw-*` values declared in
  `front/src/theme-ext.css`, because the ring repair lives there, not in the
  generated theme.

  Usage: node design/verify-theme.mjs
*/

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const designDir = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(designDir, "..");
const frontDir = path.resolve(designDir, "..", "front");
const AA = 4.5;
const FOCUS = 3;
/** Documented measurements may differ from the recomputed value by this much. */
const TOLERANCE = 0.05;

function luminance(hex) {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const linear = channels.map((v) =>
    v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  );
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

const HEX = /^#[0-9a-fA-F]{6}$/;

function readTokens(file) {
  const css = readFileSync(file, "utf8");
  const tokens = new Map();
  for (const match of css.matchAll(/(--jx-[a-z0-9-]+):\s*([^;]+);/g)) {
    const value = match[2].trim();
    if (!tokens.has(match[1]) && HEX.test(value)) {
      tokens.set(match[1], value);
    }
  }
  return tokens;
}

function token(tokens, name, file) {
  const value = tokens.get(name);
  if (!value) {
    console.error(`  missing literal token ${name} in ${path.basename(file)}`);
    return null;
  }
  return value;
}

/* A deliberately small CSS reader: enough for top-level custom-property and
   background declarations, which is all the generated themes and the app
   extension use for these tokens. */
function parseBlocks(css) {
  const blocks = [];
  // Remove comments first: a leading block comment would otherwise become part
  // of the next selector and defeat the `startsWith([theme=...])` test.
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const match of clean.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selector = match[1].replace(/\s+/g, " ").trim();
    if (!selector || selector.startsWith("@")) continue;
    const declarations = new Map();
    for (const declaration of match[2].matchAll(/(--[a-z0-9-]+|background)\s*:\s*([^;]+);/gi)) {
      declarations.set(declaration[1], declaration[2].trim());
    }
    blocks.push({ selector, declarations });
  }
  return blocks;
}

function resolveValue(value, tokens, seen = 0) {
  if (!value || seen > 8) return null;
  const trimmed = value.trim();
  if (HEX.test(trimmed)) return trimmed;
  const variable = trimmed.match(/^var\(\s*(--[a-z0-9-]+)\s*\)$/i);
  if (variable) {
    return resolveValue(tokens.get(variable[1]), tokens, seen + 1);
  }
  const hex = trimmed.match(/#[0-9a-fA-F]{6}/);
  return hex ? hex[0] : null;
}

function themeTokenMap(generatedBlocks, extBlocks, themeAttr) {
  const map = new Map();
  // Generated tokens first, then the extension can override/extend them.
  for (const block of generatedBlocks) {
    if (!block.selector.startsWith(`[theme="${themeAttr}"]`)) continue;
    for (const [name, value] of block.declarations) {
      if (name.startsWith("--") && !map.has(name)) map.set(name, value);
    }
  }
  for (const block of extBlocks) {
    if (!block.selector.startsWith(`[theme="${themeAttr}"]`)) continue;
    for (const [name, value] of block.declarations) {
      if (name.startsWith("--")) map.set(name, value);
    }
  }
  return map;
}

function backgroundFor(generatedBlocks, themeAttr, marker, tokens) {
  for (const block of generatedBlocks) {
    if (!block.selector.startsWith(`[theme="${themeAttr}"]`)) continue;
    if (!block.selector.includes(marker)) continue;
    const background = block.declarations.get("background");
    if (background) {
      return resolveValue(background, tokens);
    }
  }
  return null;
}

function ringFor(extBlocks, generatedBlocks, themeAttr, marker, tokens) {
  for (const block of extBlocks) {
    if (!block.selector.startsWith(`[theme="${themeAttr}"]`)) continue;
    if (!block.selector.includes(marker)) continue;
    const ring = block.declarations.get("--jx-focus-ring");
    if (ring) {
      return resolveValue(ring, tokens);
    }
  }
  // No surface override: the inherited generated ring applies.
  for (const block of generatedBlocks) {
    if (!block.selector.startsWith(`[theme="${themeAttr}"]`)) continue;
    const ring = block.declarations.get("--jx-focus-ring");
    if (ring) {
      return resolveValue(ring, tokens);
    }
  }
  return null;
}

const THEMES = [
  {
    name: "kiwiengine (light)",
    attr: "kiwiengine",
    file: path.join(frontDir, "src/generated/kiwiengine-theme.css"),
    ladder: true
  },
  {
    name: "kiwiengine-dark",
    attr: "kiwiengine-dark",
    file: path.join(frontDir, "src/generated/kiwiengine-dark-theme.css"),
    ladder: true
  }
];

const extFile = path.join(frontDir, "src/theme-ext.css");
const extBlocks = parseBlocks(readFileSync(extFile, "utf8"));

/* Deep bands where the generated accent equals the band (or, on the dark CTA,
   where the band is the accent itself). The marker is the selector fragment the
   generated theme and the extension both use. */
const DEEP_SURFACES = [
  { name: "hero", bgMarker: ":where([hero])", ringMarker: "[hero]" },
  { name: "cta", bgMarker: ":where([cta])", ringMarker: "[cta]" },
  // The broad `section, article, ... footer` rule paints a surface first; the
  // deep footer is the later `:where(footer)` rule.
  { name: "footer", bgMarker: ":where(footer)", ringMarker: "footer" },
  {
    name: "kw-research",
    bgMarker: '[surface="kw-research"]',
    ringMarker: '[surface="kw-research"]'
  },
  { name: "kw-stage", bgMarker: '[surface="kw-stage"]', ringMarker: '[surface="kw-stage"]' }
];

// Pairs the built pages rely on. [foreground, background, label]
const PAIRS = [
  ["--jx-text", "--jx-page", "body on page"],
  ["--jx-text", "--jx-surface", "body on surface"],
  ["--jx-text", "--jx-surface-strong", "body on strong surface"],
  ["--jx-text-muted", "--jx-page", "muted ink on page"],
  ["--jx-text-soft", "--jx-page", "soft ink on page"],
  ["--jx-text-soft", "--jx-surface", "soft ink on surface"],
  ["--jx-heading", "--jx-page", "heading on page"],
  ["--jx-heading", "--jx-surface", "heading on surface"],
  ["--jx-text-inverse", "--jx-accent", "button ink on accent"],
  ["--jx-text-inverse", "--jx-cta-background", "CTA ink on CTA band"],
  ["--jx-accent", "--jx-page", "accent link on page"],
  ["--jx-accent", "--jx-accent-tint", "badge ink on badge tint"],
  ["--jx-warm", "--jx-warm-soft", "warm badge ink on warm-soft"]
];

let failures = 0;

for (const theme of THEMES) {
  const tokens = readTokens(theme.file);
  const generatedBlocks = parseBlocks(readFileSync(theme.file, "utf8"));
  const allTokens = themeTokenMap(generatedBlocks, extBlocks, theme.attr);
  console.log(`\n${theme.name}`);

  for (const [fgName, bgName, label] of PAIRS) {
    const fg = token(tokens, fgName, theme.file);
    const bg = token(tokens, bgName, theme.file);
    if (!fg || !bg) {
      failures += 1;
      continue;
    }
    const ratio = contrast(fg, bg);
    const ok = ratio >= AA;
    if (!ok) {
      failures += 1;
    }
    console.log(
      `  ${ok ? "ok  " : "FAIL"} ${label.padEnd(30)} ${fg}/${bg}  ${ratio.toFixed(2)}`
    );
  }

  if (theme.ladder) {
    const page = token(tokens, "--jx-page", theme.file);
    const order = ["--jx-text-soft", "--jx-text-muted", "--jx-text", "--jx-heading"];
    const ratios = order.map((name) => {
      const value = token(tokens, name, theme.file);
      return value ? contrast(value, page) : 0;
    });
    const ascending = ratios.every((value, i) => i === 0 || value > ratios[i - 1]);
    if (!ascending) {
      failures += 1;
    }
    console.log(
      `  ${ascending ? "ok  " : "FAIL"} ink ladder (soft < muted < body < heading)  ${ratios
        .map((r) => r.toFixed(2))
        .join(" < ")}`
    );
  }

  for (const surface of DEEP_SURFACES) {
    const background = backgroundFor(generatedBlocks, theme.attr, surface.bgMarker, allTokens);
    const ring = ringFor(extBlocks, generatedBlocks, theme.attr, surface.ringMarker, allTokens);
    if (!background || !ring) {
      failures += 1;
      console.log(
        `  FAIL focus ring on ${surface.name.padEnd(12)} could not resolve ${!background ? "surface" : "ring"}`
      );
      continue;
    }
    const ratio = contrast(ring, background);
    const ok = ratio >= FOCUS;
    if (!ok) {
      failures += 1;
    }
    console.log(
      `  ${ok ? "ok  " : "FAIL"} focus ring on ${surface.name.padEnd(12)} ${ring}/${background}  ${ratio.toFixed(2)}`
    );
  }
}

/*
  A documented ratio is a record, not a source. Both readers below find the
  pair and the number in human prose, recompute the pair, and fail when the
  prose has drifted from the tokens. They never edit the prose.

  The README table is `| pair | ratio | use |`, where the pair cell carries two
  hex values and the ratio cell may be bold (`**1.64**`). The specimen page
  states a pair in two `<code>` elements and the ratio in a following
  `<strong>N.NN:1</strong>`.
*/
function checkDocumentedRatio({ file, line, label, hexes, documented }) {
  const actual = contrast(hexes[0], hexes[1]);
  if (Math.abs(actual - documented) <= TOLERANCE) {
    return true;
  }
  failures += 1;
  console.error(
    `  FAIL ${path.relative(appRoot, file)}:${line} "${label}" documents ${documented.toFixed(
      2
    )}:1 but ${hexes[0]}/${hexes[1]} computes ${actual.toFixed(2)}:1 (tolerance ${TOLERANCE})`
  );
  return false;
}

function verifyReadmeTable() {
  const file = path.join(designDir, "README.md");
  if (!existsSync(file)) {
    failures += 1;
    console.error(`  FAIL ${path.relative(appRoot, file)}: file not found`);
    return;
  }
  const rows = [];
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((text, index) => {
    if (!text.trim().startsWith("|")) return;
    const cells = text.split("|").map((cell) => cell.trim());
    if (cells.length < 5) return;
    const pair = cells[1];
    const ratioCell = cells[2].replace(/\*/g, "");
    if (!/^\d+(?:\.\d+)?$/.test(ratioCell)) return;
    const hexes = pair.match(/#[0-9a-fA-F]{6}/g) ?? [];
    if (hexes.length !== 2) return;
    rows.push({ file, line: index + 1, label: pair, hexes, documented: Number(ratioCell) });
  });

  if (rows.length === 0) {
    failures += 1;
    console.error(`  FAIL ${path.relative(appRoot, file)}: no measured rows found`);
    return;
  }

  let ok = true;
  for (const row of rows) {
    ok = checkDocumentedRatio(row) && ok;
  }
  if (ok) {
    console.log(`  ok   design/README.md measured table (${rows.length} rows)`);
  }
}

function verifySpecimen() {
  const file = path.join(frontDir, "specimen.html");
  if (!existsSync(file)) {
    failures += 1;
    console.error(`  FAIL ${path.relative(appRoot, file)}: file not found`);
    return;
  }
  const html = readFileSync(file, "utf8");
  const rows = [];
  for (const article of html.matchAll(/<article\b[\s\S]*?<\/article>/gi)) {
    const block = article[0];
    const hexes = [...block.matchAll(/<code>(#[0-9a-fA-F]{6})<\/code>/g)].map((match) => match[1]);
    const claim = block.match(/<strong>(\d+(?:\.\d+)?):1<\/strong>/);
    if (hexes.length !== 2 || !claim) continue;
    const label = block.match(/<span eyebrow>([^<]+)<\/span>/)?.[1]?.trim() ?? `${hexes[0]}/${hexes[1]}`;
    const line = html.slice(0, article.index).split("\n").length;
    rows.push({ file, line, label, hexes, documented: Number(claim[1]) });
  }

  if (rows.length === 0) {
    failures += 1;
    console.error(`  FAIL ${path.relative(appRoot, file)}: no documented pairs found`);
    return;
  }

  let ok = true;
  for (const row of rows) {
    ok = checkDocumentedRatio(row) && ok;
  }
  if (ok) {
    console.log(`  ok   front/specimen.html measured pairs (${rows.length} blocks)`);
  }
}

console.log("");
verifyReadmeTable();
verifySpecimen();

if (failures > 0) {
  console.error(`\n${failures} theme check(s) failed.`);
  process.exitCode = 1;
} else {
  console.log("\nAll theme contrast, ladder, focus-ring and documented-ratio checks passed.");
}
