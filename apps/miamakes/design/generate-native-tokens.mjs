/*
  Generates mobile/src/theme/generated.ts from the single design source,
  apps/miamakes/design/miamakes.theme.yaml.

  The web app gets CSS from the Juice generator. This script gives React Native
  the same palette, named surfaces, typography, and banner gradients in a form
  Metro can import. Spacing and radii are layout tokens shared with the web
  stylesheet and live in src/theme/index.ts.

  Run: `yarn workspace @citrusworx/miamakes-mobile theme:native`
  Check: `yarn workspace @citrusworx/miamakes-mobile theme:native:check`
*/
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { load } from "js-yaml";

const designDir = path.dirname(fileURLToPath(import.meta.url));
const configPath = path.join(designDir, "miamakes.theme.yaml");
const outPath = path.join(designDir, "..", "mobile", "src", "theme", "generated.ts");

const config = load(readFileSync(configPath, "utf8"));

function splitTopLevel(value) {
  const parts = [];
  let depth = 0;
  let current = "";

  for (const char of value) {
    if (char === "(") depth += 1;
    else if (char === ")") depth -= 1;

    if (char === "," && depth === 0) {
      parts.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  if (current.trim()) parts.push(current.trim());
  return parts;
}

function parseRadial(part) {
  const match = /^radial-gradient\(\s*circle at ([\d.]+)% ([\d.]+)%\s*,\s*(#[0-9a-fA-F]{3,8})\s+0(?:\s+([\d.]+)%)?\s*,\s*transparent(?:\s+[\d.]+%)?\s*\)$/.exec(
    part,
  );
  if (!match) return null;
  return {
    x: Number(match[1]) / 100,
    y: Number(match[2]) / 100,
    size: Number(match[4] ?? 8) / 100,
    color: match[3],
  };
}

function parseLinear(part) {
  const match = /^linear-gradient\(\s*([\d.]+)deg\s*,\s*(.+)\)$/.exec(part);
  if (!match) return null;

  const stops = splitTopLevel(match[2]).map((stop) => {
    const stopMatch = /^(#[0-9a-fA-F]{3,8})\s+([\d.]+)%$/.exec(stop.trim());
    if (!stopMatch) throw new Error(`Unsupported gradient stop: ${stop}`);
    return { color: stopMatch[1], at: Number(stopMatch[2]) / 100 };
  });

  return { angle: Number(match[1]), stops };
}

function parseBanner(background) {
  const base = { angle: 180, stops: [] };
  const blobs = [];

  for (const part of splitTopLevel(background)) {
    if (part.startsWith("radial-gradient")) {
      const blob = parseRadial(part);
      if (!blob) throw new Error(`Unsupported radial gradient: ${part}`);
      blobs.push(blob);
      continue;
    }

    if (part.startsWith("linear-gradient")) {
      const linear = parseLinear(part);
      if (!linear) throw new Error(`Unsupported linear gradient: ${part}`);
      base.angle = linear.angle;
      base.stops = linear.stops;
      continue;
    }

    throw new Error(`Unknown gradient layer: ${part}`);
  }

  return { base, blobs };
}

const bannerArt = {};
for (const surface of config.named_surfaces ?? []) {
  if (surface.name.startsWith("mm-photo-")) {
    bannerArt[surface.name] = parseBanner(surface.background);
  }
}

const namedSurfaces = {};
for (const surface of config.named_surfaces ?? []) {
  namedSurfaces[surface.name] = {
    background: surface.background,
    color: surface.color,
    border: surface.border,
    shadow: surface.shadow,
  };
}

const output = `/*
  Generated from apps/miamakes/design/miamakes.theme.yaml.
  Do not edit by hand. Run \`yarn workspace @citrusworx/miamakes-mobile theme:native\`.
*/

export const meta = ${JSON.stringify(
  { id: config.id, name: config.name, selector: config.selector, version: config.version },
  null,
  2,
)} as const;

export const palette = ${JSON.stringify(config.palette, null, 2)} as const;

export const typography = ${JSON.stringify(config.typography, null, 2)} as const;

export const namedSurfaces = ${JSON.stringify(namedSurfaces, null, 2)} as const;

export type BannerSpec = {
  base: { angle: number; stops: { color: string; at: number }[] };
  blobs: { x: number; y: number; size: number; color: string }[];
};

export const bannerArt: Record<string, BannerSpec> = ${JSON.stringify(bannerArt, null, 2)};
`;

const normalized = output.replace(/\r\n/g, "\n");

if (process.argv.includes("--check")) {
  const current = existsSync(outPath)
    ? readFileSync(outPath, "utf8").replace(/\r\n/g, "\n")
    : "";

  if (current !== normalized) {
    console.error(`Native theme drift: ${outPath} does not match ${configPath}.`);
    console.error("Run `yarn workspace @citrusworx/miamakes-mobile theme:native`.");
    process.exit(1);
  }

  console.log("Native theme is up to date.");
} else {
  mkdirSync(path.dirname(outPath), { recursive: true });
  writeFileSync(outPath, normalized, "utf8");
  console.log(`Generated native theme tokens from ${configPath}`);
  console.log(`- ${outPath}`);
}
