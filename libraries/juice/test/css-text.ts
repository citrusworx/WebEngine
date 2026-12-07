import postcss from "postcss";
import { readFileSync } from "node:fs";

/**
 * Expands a Sass-compressed stylesheet for assertion-friendly reading.
 *
 * - declarations get `": "` between property and value, and `", "` in values
 * - `rgba(0, 0, 0, 0)` is reported as `transparent` (the compressor's equivalent)
 * - selectors get `", "` between list items and spaces around `>`
 * - `@media` / `@supports` preludes get their conventional spacing
 *
 * Tests call this so assertions describe structure, not the compressor's
 * formatting.
 */
function normalizeSelector(selector: string): string {
  const parts: string[] = [];
  let depth = 0;
  let part = "";

  for (const ch of selector) {
    if (ch === "(") depth += 1;
    if (ch === ")") depth -= 1;
    if (ch === "," && depth === 0) {
      parts.push(part);
      part = "";
      continue;
    }
    part += ch;
  }
  parts.push(part);

  return parts
    .map((piece) =>
      piece
        .replace(/\s*,\s*/g, ", ")
        .replace(/\s*>\s*/g, " > ")
        .replace(/:has\( >/g, ":has(>")
        .replace(/:has\(\s*\+\s*/g, ":has(+ ")
        .replace(/\s+/g, " ")
        .trim()
    )
    .join(",\n");
}

export function expandCss(css: string): string {
  const root = postcss.parse(css);

  root.walkDecls((decl) => {
    decl.raws.between = ": ";
    decl.value = decl.value
      .replace(/,(?=\S)/g, ", ")
      .replace(/rgba\(0, 0, 0, 0\)/g, "transparent")
      .replace(/(^|[^\w.])\.(\d)/g, (_match, prefix, digit) => `${prefix}0.${digit}`);
  });

  root.walkRules((rule) => {
    rule.selector = normalizeSelector(rule.selector);
    rule.raws.between = " ";
    rule.raws.before = "\n";
  });

  root.walkAtRules((at) => {
    if (at.name === "media" || at.name === "supports") {
      at.params = at.params
        .replace(/\)\s*and\s*\(/gi, ") and (")
        .replace(/\s*:\s*/g, ": ")
        .replace(/\s+/g, " ")
        .trim();
      at.raws.afterName = " ";
      at.raws.between = " ";
      at.raws.before = "\n";
    }
  });

  // Keep trailing semicolons so `toContain("prop: value;")` assertions match.
  root.walk((node) => {
    if (node.nodes) {
      node.raws.semicolon = true;
    }
  });

  return root.toString();
}

export function readCssFile(path: string): string {
  return expandCss(readFileSync(path, "utf-8"));
}
