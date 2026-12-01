/**
 * Opt-in live Spaces/CDN contract.
 *
 *   GRAPEVINE_LIVE=1 GRAPEVINE_LIVE_SPACES=1 \
 *   DO_SPACES_ACCESS_KEY_ID=... DO_SPACES_SECRET_ACCESS_KEY=... \
 *   yarn workspace @citrusworx/grapevine test:live:spaces
 *
 * Creates one bucket and one CDN endpoint, exercises object/ACL/sync/presign
 * helpers, and deletes everything.
 */
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import axios from "axios";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
    createSpace,
    createSpacePresignedUrl,
    copySpaceObject,
    deleteSpace,
    deleteSpaceObjects,
    getSpaceAcl,
    listSpaceObjects,
    putSpaceAcl,
    putSpaceObject,
    spaceOriginHostname
} from "../providers/digitalocean/spaces/spaces.js";
import { syncSpaceDirectory } from "../providers/digitalocean/spaces/sync.js";
import {
    createCdnEndpoint,
    deleteCdnEndpoint,
    purgeCdnCache,
    waitForCdnEdge
} from "../providers/digitalocean/cdn/cdn.js";
import { resolveDoToken } from "../config/credentials.js";

const LIVE = process.env.GRAPEVINE_LIVE === "1";
const LIVE_SPACES = process.env.GRAPEVINE_LIVE_SPACES === "1";
const TOKEN_ENV = process.env.GRAPEVINE_LIVE_TOKEN_ENV?.trim() || "DO_TOKEN";
const REGION = process.env.GRAPEVINE_LIVE_REGION?.trim() || "nyc3";
const runId = new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14) + "-" + Math.random().toString(36).slice(2, 7);
const bucket = `gv-smoke-${runId}-media`.toLowerCase().slice(0, 63);

let cdnId: string | undefined;
let tempDir: string | undefined;

async function emptyBucket(): Promise<void> {
    for (let page = 0; page < 100; page += 1) {
        const listed = await listSpaceObjects(bucket, REGION);
        const keys = listed.objects.map((object) => object.key);
        if (keys.length === 0) {
            return;
        }
        await deleteSpaceObjects(bucket, REGION, keys);
        if (!listed.truncated) {
            return;
        }
    }
}

beforeAll(async () => {
    if (!LIVE || !LIVE_SPACES) {
        throw new Error(
            "Spaces live tests are opt-in. Set GRAPEVINE_LIVE=1 and GRAPEVINE_LIVE_SPACES=1."
        );
    }
    resolveDoToken({ source: "env", env: TOKEN_ENV });
    if (!process.env.DO_SPACES_ACCESS_KEY_ID?.trim() || !process.env.DO_SPACES_SECRET_ACCESS_KEY?.trim()) {
        throw new Error("DO_SPACES_ACCESS_KEY_ID and DO_SPACES_SECRET_ACCESS_KEY are required.");
    }
    console.info(`[grapevine-live-spaces] run=${runId} region=${REGION} bucket=${bucket}`);
});

afterAll(async () => {
    if (cdnId) {
        await deleteCdnEndpoint(cdnId).catch(() => undefined);
    }
    try {
        await emptyBucket();
    } catch {
        // best effort
    }
    await deleteSpace(bucket, REGION).catch(() => undefined);
    if (tempDir) {
        await rm(tempDir, { recursive: true, force: true });
    }
});

describe("live Spaces and CDN", () => {
    it("creates a bucket, exercises objects/ACL/sync/presign, and serves a CDN edge", async () => {
        const created = await createSpace({ name: bucket, region: REGION, acl: "public-read" });
        expect(created.acl).toBe("public-read");

        await expect(getSpaceAcl(bucket, REGION)).resolves.toBe("public-read");
        await putSpaceAcl(bucket, REGION, "private");
        await expect(getSpaceAcl(bucket, REGION)).resolves.toBe("private");
        await putSpaceAcl(bucket, REGION, "public-read");

        await putSpaceObject(bucket, REGION, "hello.txt", "hello from grapevine", {
            content_type: "text/plain",
            acl: "public-read"
        });
        const presigned = createSpacePresignedUrl(bucket, REGION, "hello.txt", { expires_seconds: 300 });
        const fetched = await axios.get<string>(presigned, { responseType: "text" });
        expect(fetched.data).toBe("hello from grapevine");

        await copySpaceObject(bucket, REGION, "hello.txt", "copy.txt");
        const copied = await listSpaceObjects(bucket, REGION, { prefix: "copy" });
        expect(copied.objects.map((object) => object.key)).toContain("copy.txt");
        const deleted = await deleteSpaceObjects(bucket, REGION, ["copy.txt"]);
        expect(deleted.deleted).toContain("copy.txt");

        tempDir = await mkdtemp(path.join(tmpdir(), "grape-spaces-live-"));
        await mkdir(path.join(tempDir, "assets"), { recursive: true });
        await writeFile(path.join(tempDir, "index.html"), "<h1>hello</h1>");
        await writeFile(path.join(tempDir, "assets", "app.js"), "console.log(1)");
        await putSpaceObject(bucket, REGION, "site/old.txt", "stale", { content_type: "text/plain" });
        const synced = await syncSpaceDirectory(bucket, REGION, tempDir, {
            prefix: "site/",
            delete: true,
            cache_control: "public, max-age=60",
            acl: "public-read"
        });
        expect(synced.uploaded).toBe(2);
        expect(synced.deleted).toBeGreaterThanOrEqual(1);
        const site = await listSpaceObjects(bucket, REGION, { prefix: "site/" });
        const siteKeys = site.objects.map((object) => object.key);
        expect(siteKeys).toContain("site/index.html");
        expect(siteKeys).toContain("site/assets/app.js");
        expect(siteKeys).not.toContain("site/old.txt");

        const endpoint = await createCdnEndpoint({
            origin: spaceOriginHostname(bucket, REGION),
            ttl: 3600
        });
        cdnId = endpoint.id;
        await waitForCdnEdge(endpoint.endpoint, {
            path: "/hello.txt",
            timeoutMs: 10 * 60 * 1000,
            pollMs: 10_000
        });
        await purgeCdnCache(endpoint.id);
        await purgeCdnCache(endpoint.id, ["hello.txt"]);
    });
});
