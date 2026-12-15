/*
  Checks the committed CitrusWorx themes against the pairs the design system
  actually uses. Reads the generated CSS (not the YAML), so it measures what
  the browser will receive.

  Two things are enforced:
    1. the ink ladder reads soft < muted < body < heading on the page
    2. every fixed text/background pair the site uses clears WCAG AA (4.5)

  Values must stay literal hex in the generated CSS for this check to see them.
  Role bindings (var(...)) are skipped by design: the contract they express is
  covered by the Juice theme contract, not here.

  Usage: node design/verify-theme.mjs
*/

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const designDir = path.dirname(fileURLToPath(import.meta.url));
const frontDir = path.resolve(designDir, "..", "front");
const AA = 4.5;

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

const THEMES = [
  {
    name: "citrusworx (light)",
    file: path.join(frontDir, "src/generated/citrusworx-theme.css"),
    ladder: true
  },
  {
    name: "citrusworx-dark",
    file: path.join(frontDir, "src/generated/citrusworx-dark-theme.css"),
    ladder: true
  }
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
}

if (failures > 0) {
  console.error(`\n${failures} theme check(s) failed.`);
  process.exitCode = 1;
} else {
  console.log("\nAll theme contrast and ladder checks passed.");
}
