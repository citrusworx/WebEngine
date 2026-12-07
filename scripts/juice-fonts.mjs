#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const juice = join(repoRoot, "libraries", "juice");
const docPath = join(repoRoot, "docs", "juice", "juice-fonts.md");
const START = "<!-- font-catalog:start -->";
const END = "<!-- font-catalog:end -->";

const read = (relativePath) => readFileSync(join(juice, relativePath), "utf8");

function variables(relativePath) {
    const map = new Map();
    for (const match of read(relativePath).matchAll(/\$([\w-]+)\s*:\s*'([^']+)'/g)) {
        map.set(match[1], match[2]);
    }
    return map;
}

function googleUrls() {
    const urls = new Map();
    for (const match of read("src/tokens/fonts/google/faces.scss").matchAll(
        /\$?@import\s+url\(\s*['"]([^'"]+)['"]\s*\)/g
    )) {
        const url = match[1];
        const family = decodeURIComponent(
            (url.match(/[?&]family=([^&:]+)/)?.[1] ?? "").replace(/\+/g, " ")
        );
        if (family) urls.set(family, url);
    }
    return urls;
}

function rules(relativePath, styleVariables) {
    const out = [];
    for (const match of read(relativePath).matchAll(/\[font="([^"]+)"\][^{]*\{([^}]+)\}/g)) {
        const value = match[1];
        const body = match[2];
        const familyToken = body.match(/font-family:\s*([^;]+);/)?.[1]?.trim() ?? "";
        const family = familyToken.startsWith("$")
            ? (styleVariables.get(familyToken.slice(1)) ?? familyToken)
            : (familyToken.match(/^['"]([^'"]+)['"]/)?.[1] ?? familyToken);
        const weight = body.match(/font-weight:\s*(\d+)/)?.[1] ?? "";
        if (!out.some((entry) => entry.value === value)) {
            out.push({ value, family, weight });
        }
    }
    return out;
}

const googleVars = variables("src/tokens/fonts/google/variables.scss");
const adobeVars = variables("src/tokens/fonts/adobe/variables.scss");
const urls = googleUrls();

const googleRules = [
    ...rules("src/styles/fonts/google.scss", googleVars),
    ...rules("src/core/typography.scss", new Map())
];
const adobeRules = rules("src/styles/fonts/adobe.scss", adobeVars);

const googleRows = googleRules.map(
    ({ value, family, weight }) =>
        `| \`[font="${value}"]\` | ${family}${weight ? ` (${weight})` : ""} | [Google CSS](${urls.get(family) ?? ""}) |`
);

const adobeRows = adobeRules.map(
    ({ value, family, weight }) =>
        `| \`[font="${value}"]\` | ${family}${weight ? ` (${weight})` : ""} | Adobe kit |`
);

const table = [
    "### Google Fonts",
    "",
    "| Attribute | Family | Load with |",
    "|---|---|---|",
    ...googleRows,
    "",
    "### Adobe Fonts",
    "",
    "These families come from Typekit kit `iuv1iky` and cannot be redistributed.",
    "",
    "| Attribute | Family | Load with |",
    "|---|---|---|",
    ...adobeRows
].join("\n");

const doc = readFileSync(docPath, "utf-8");
const start = doc.indexOf(START);
const end = doc.indexOf(END);
if (start === -1 || end === -1) {
    throw new Error("docs/juice/juice-fonts.md is missing the font-catalog markers");
}

const next = `${doc.slice(0, start + START.length)}\n${table}\n${doc.slice(end)}`;

if (process.argv.includes("--write")) {
    writeFileSync(docPath, next);
    console.log(`wrote ${docPath} (${googleRows.length} Google, ${adobeRows.length} Adobe)`);
    process.exit(0);
}

if (next !== doc) {
    console.error("docs/juice/juice-fonts.md is stale; run `node scripts/juice-fonts.mjs --write`");
    process.exit(1);
}

console.log(`font catalog is current (${googleRows.length} Google, ${adobeRows.length} Adobe)`);
