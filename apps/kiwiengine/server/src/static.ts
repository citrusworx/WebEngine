/*
  Static file serving as a Seltzer pipeline stage.

  This is the piece nginx used to do: resolve a URL to a file, answer with the
  right type, support conditional requests, compress text, apply a cache policy,
  refuse dotfiles and traversal, and serve the site's own 404 page.

  Compression is precomputed at build time (`server/scripts/precompress.mjs`):
  `.br` and `.gz` sidecars are served when the client accepts them, so the
  request path does no compression work. A runtime gzip fallback covers a dist
  tree without sidecars.

  It runs before Seltzer's `route` stage and returns `ResponseData` for anything
  that is not under /api, which short-circuits routing and jumps to `send`. The
  runtime still writes the response, including Content-Length and HEAD handling.
*/

import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { promisify } from "node:util";
import { gzip } from "node:zlib";
import type { ResponseData, Stage } from "@citrusworx/seltzer";

const gzipAsync = promisify(gzip);

const MIME: Record<string, string> = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".json": "application/json",
    ".map": "application/json",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".avif": "image/avif",
    ".ico": "image/x-icon",
    ".xml": "application/xml",
    ".txt": "text/plain; charset=utf-8",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".ttf": "font/ttf",
    ".otf": "font/otf",
    ".webmanifest": "application/manifest+json"
};

const COMPRESSIBLE = new Set([".html", ".css", ".js", ".mjs", ".json", ".map", ".svg", ".xml", ".txt", ".webmanifest"]);

/** Runtime gzip fallback cache, bounded. Only used when sidecars are absent. */
const GZIP_CACHE_LIMIT = 32;

function cacheControlFor(pathname: string): string {
    if (pathname.startsWith("/assets/")) {
        return "public, max-age=31536000";
    }
    if (pathname === "/og.png" || pathname === "/favicon.svg") {
        return "public, max-age=604800";
    }
    if (pathname === "/sitemap.xml" || pathname === "/robots.txt") {
        return "public, max-age=86400";
    }
    return "no-cache";
}

type Encoding = "br" | "gzip";

/** Honours q-values and prefers brotli. */
function preferredEncoding(header: string | undefined): Encoding | null {
    if (!header) {
        return null;
    }

    const quality = new Map<string, number>();
    for (const part of header.split(",")) {
        const [token, ...params] = part.trim().split(";");
        const name = token?.trim().toLowerCase();
        if (!name) {
            continue;
        }
        const q = params.map((param) => param.trim()).find((param) => param.startsWith("q="));
        quality.set(name, q ? Number(q.slice(2)) : 1);
    }

    if ((quality.get("br") ?? 0) > 0) {
        return "br";
    }
    if ((quality.get("gzip") ?? 0) > 0 || (quality.get("*") ?? 0) > 0) {
        return "gzip";
    }
    return null;
}

function etagMatches(header: string | undefined, etag: string): boolean {
    if (!header) {
        return false;
    }
    return header
        .split(",")
        .map((value) => value.trim())
        .some((value) => value === "*" || value === etag || value === `W/${etag}`);
}

type FileInfo = { size: number; mtimeMs: number; isFile: () => boolean; isDirectory: () => boolean };

async function statOrNull(path: string): Promise<FileInfo | null> {
    try {
        return (await stat(path)) as unknown as FileInfo;
    } catch {
        return null;
    }
}

export function createStaticStage(options: { root: string }): Stage {
    const root = options.root;
    const gzipCache = new Map<string, Buffer>();

    const notFound = async (): Promise<ResponseData> => {
        const headers = {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store"
        };
        try {
            return { status: 404, headers, body: await readFile(join(root, "404.html")) };
        } catch {
            return { status: 404, headers, body: "Not Found" };
        }
    };

    return async (ctx) => {
        const method = (ctx.method ?? "GET").toUpperCase();
        if (method !== "GET" && method !== "HEAD") {
            return undefined;
        }

        const pathname = ctx.path ?? "/";
        if (pathname === "/api" || pathname.startsWith("/api/")) {
            return undefined;
        }

        let decoded: string;
        try {
            decoded = decodeURIComponent(pathname);
        } catch {
            return { status: 400, headers: { "Content-Type": "text/plain; charset=utf-8" }, body: "Bad Request" };
        }

        if (decoded.includes("\0")) {
            return notFound();
        }

        // Dotfiles and dot-directories are not served, and traversal is refused
        // rather than normalised away.
        const segments = decoded.split("/").filter((segment) => segment.length > 0);
        if (segments.some((segment) => segment.startsWith("."))) {
            return notFound();
        }

        const normalised = normalize(decoded).replace(/\\/g, "/");
        if (normalised.split("/").includes("..") || normalised === "/404.html") {
            return notFound();
        }

        const target = join(root, normalised);
        if (target !== root && !target.startsWith(root + sep)) {
            return notFound();
        }

        let info = await statOrNull(target);
        let filePath = target;
        if (info?.isDirectory()) {
            filePath = join(target, "index.html");
            info = await statOrNull(filePath);
        }
        if (!info || !info.isFile()) {
            return notFound();
        }

        const extension = extname(filePath).toLowerCase();
        const compressible = COMPRESSIBLE.has(extension);
        const requested = compressible ? preferredEncoding(ctx.headers?.["accept-encoding"]) : null;

        // Pick the representation before answering 304, so the ETag identifies
        // the bytes the client actually holds.
        let representation: Encoding | null = null;
        if (requested === "br") {
            representation = (await statOrNull(`${filePath}.br`)) ? "br" : (await statOrNull(`${filePath}.gz`)) ? "gzip" : null;
        } else if (requested === "gzip") {
            representation = (await statOrNull(`${filePath}.gz`)) || info.size >= 1024 ? "gzip" : null;
        }

        const base = `${info.size.toString(16)}-${Math.floor(info.mtimeMs).toString(16)}`;
        const suffix = representation === "br" ? "-br" : representation === "gzip" ? "-gz" : "";
        const etag = `"${base}${suffix}"`;

        const headers: Record<string, string> = {
            "Content-Type": MIME[extension] ?? "application/octet-stream",
            ETag: etag,
            "Cache-Control": cacheControlFor(normalised)
        };
        if (compressible) {
            headers.Vary = "Accept-Encoding";
        }

        if (etagMatches(ctx.headers?.["if-none-match"], etag)) {
            return { status: 304, headers };
        }

        const data = await readFile(filePath);
        let body: Buffer = data;

        if (representation === "br") {
            body = await readFile(`${filePath}.br`);
            headers["Content-Encoding"] = "br";
        } else if (representation === "gzip") {
            const sidecar = await readFile(`${filePath}.gz`).catch(() => null);
            if (sidecar) {
                body = sidecar;
            } else {
                let compressed = gzipCache.get(base);
                if (!compressed) {
                    compressed = await gzipAsync(data);
                    if (gzipCache.size >= GZIP_CACHE_LIMIT) {
                        gzipCache.clear();
                    }
                    gzipCache.set(base, compressed);
                }
                body = compressed;
            }
            headers["Content-Encoding"] = "gzip";
        }

        return { headers, body };
    };
}