/*
  Build-time precompression for the served site.

  Writes `.br` and `.gz` beside each compressible file in `front/dist`, so the
  server never compresses on the request path. Brotli is the better
  representation for text (the stylesheet is 117 kB brotli against 264 kB gzip),
  and a static site has no reason to compute either per request.

  Sidecars are ignored by git (`dist` is generated) and are written only when
  absent or older than their source, so the step is idempotent.

  Usage: node server/scripts/precompress.mjs [dist-dir]
*/

import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { brotliCompress, constants, gzip } from "node:zlib";

const gzipAsync = promisify(gzip);
const brotliAsync = promisify(brotliCompress);

const COMPRESSIBLE = new Set([".html", ".css", ".js", ".mjs", ".json", ".map", ".svg", ".xml", ".txt", ".webmanifest"]);
const MIN_BYTES = 1024;

const dist = process.argv[2] ?? fileURLToPath(new URL("../../front/dist", import.meta.url));

async function walk(dir, out = []) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name);
        if (entry.isDirectory()) {
            await walk(full, out);
        } else {
            out.push(full);
        }
    }
    return out;
}

const files = await walk(dist);
let written = 0;
let skipped = 0;
let savedBytes = 0;

for (const file of files) {
    if (!COMPRESSIBLE.has(extname(file).toLowerCase())) {
        continue;
    }

    const info = await stat(file);
    if (info.size < MIN_BYTES) {
        continue;
    }

    const raw = await readFile(file);

    for (const [extension, encode] of [
        [".br", () => brotliAsync(raw, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } })],
        [".gz", () => gzipAsync(raw, { level: 9 })]
    ]) {
        const target = `${file}${extension}`;
        const existing = await stat(target).catch(() => null);
        if (existing && existing.mtimeMs >= info.mtimeMs) {
            skipped += 1;
            continue;
        }
        const encoded = await encode();
        if (encoded.byteLength >= raw.byteLength) {
            skipped += 1;
            continue;
        }
        await writeFile(target, encoded);
        savedBytes += raw.byteLength - encoded.byteLength;
        written += 1;
    }
}

console.log(
    `precompress: ${written} sidecars written, ${skipped} skipped, ${(savedBytes / 1024).toFixed(1)} kB saved per full serve (${dist})`
);