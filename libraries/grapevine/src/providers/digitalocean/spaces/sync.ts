import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import {
    deleteSpaceObjects,
    listSpaceObjects,
    putSpaceObject,
    type SpaceCallOptions
} from "./spaces.js";

export interface SpaceSyncOptions extends SpaceCallOptions {
    prefix?: string;
    /** Delete remote keys under the prefix that are not present locally. */
    delete?: boolean;
    cache_control?: string;
    /** Object ACL to apply to each uploaded key. */
    acl?: "private" | "public-read";
}

export interface SpaceSyncResult {
    uploaded: number;
    deleted: number;
}

const CONTENT_TYPES: Record<string, string> = {
    ".html": "text/html; charset=utf-8",
    ".htm": "text/html; charset=utf-8",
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
    ".gif": "image/gif",
    ".ico": "image/x-icon",
    ".txt": "text/plain; charset=utf-8",
    ".xml": "application/xml",
    ".wasm": "application/wasm",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".ttf": "font/ttf",
    ".pdf": "application/pdf"
};

export function contentTypeForPath(file: string): string {
    return CONTENT_TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream";
}

async function walk(root: string): Promise<string[]> {
    const entries = await readdir(root, { withFileTypes: true });
    const files: string[] = [];
    for (const entry of entries) {
        const full = path.join(root, entry.name);
        if (entry.isDirectory()) {
            files.push(...(await walk(full)));
        } else if (entry.isFile()) {
            files.push(full);
        }
    }
    return files;
}

/**
 * Upload every file under `dir` to a Space. Keys are the relative path with
 * forward slashes, prefixed by `options.prefix`. With `delete: true`, remote
 * keys under the prefix that are absent locally are removed.
 */
export async function syncSpaceDirectory(
    bucket: string,
    region: string,
    dir: string,
    options: SpaceSyncOptions = {}
): Promise<SpaceSyncResult> {
    const files = await walk(dir);
    const prefix = options.prefix ?? "";
    const localKeys = new Set<string>();

    for (const file of files) {
        const relative = path.relative(dir, file).split(path.sep).join("/");
        const key = `${prefix}${relative}`.replace(/^\/+/, "");
        localKeys.add(key);
        const data = await readFile(file);
        await putSpaceObject(bucket, region, key, data, {
            content_type: contentTypeForPath(file),
            cache_control: options.cache_control,
            acl: options.acl,
            credentials: options.credentials,
            accessKeyEnv: options.accessKeyEnv,
            secretKeyEnv: options.secretKeyEnv
        });
    }

    let deleted = 0;
    if (options.delete) {
        const remote: string[] = [];
        let token: string | undefined;
        for (let page = 0; page < 100; page += 1) {
            const listed = await listSpaceObjects(bucket, region, {
                prefix: prefix || undefined,
                continuation_token: token,
                credentials: options.credentials,
                accessKeyEnv: options.accessKeyEnv,
                secretKeyEnv: options.secretKeyEnv
            });
            remote.push(...listed.objects.map((object) => object.key));
            if (!listed.truncated || !listed.next_token) {
                break;
            }
            token = listed.next_token;
        }
        const stale = remote.filter((key) => !localKeys.has(key));
        if (stale.length > 0) {
            const result = await deleteSpaceObjects(bucket, region, stale, {
                credentials: options.credentials,
                accessKeyEnv: options.accessKeyEnv,
                secretKeyEnv: options.secretKeyEnv
            });
            deleted = result.deleted.length;
        }
    }

    return { uploaded: files.length, deleted };
}
