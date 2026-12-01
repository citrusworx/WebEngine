/**
 * Opt-in live registry garbage-collection contract.
 *
 *   GRAPEVINE_LIVE=1 GRAPEVINE_LIVE_REGISTRY_GC=1 \
 *   yarn workspace @citrusworx/grapevine test:live:registry-gc
 *
 * Uses the free Starter tier. Garbage collection can wait up to 15 minutes for
 * write-scoped JWTs to expire, so this test has a long timeout.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
    createContainerRegistry,
    deleteContainerRegistry,
    getRegistryGarbageCollection,
    listContainerRegistries,
    runRegistryGarbageCollection
} from "../providers/digitalocean/registry/registry.js";
import { resolveDoToken } from "../config/credentials.js";

const LIVE = process.env.GRAPEVINE_LIVE === "1";
const LIVE_GC = process.env.GRAPEVINE_LIVE_REGISTRY_GC === "1";
const TOKEN_ENV = process.env.GRAPEVINE_LIVE_TOKEN_ENV?.trim() || "DO_TOKEN";
const REGION = process.env.GRAPEVINE_LIVE_REGION?.trim() || "nyc3";
const KEEP = process.env.GRAPEVINE_LIVE_KEEP === "1";
const runId = new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14) + "-" + Math.random().toString(36).slice(2, 7);
const name = `gv-smoke-${runId}`.toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(0, 63);

let created = false;

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

beforeAll(() => {
    if (!LIVE || !LIVE_GC) {
        throw new Error(
            "Registry GC live tests are opt-in. Set GRAPEVINE_LIVE=1 and GRAPEVINE_LIVE_REGISTRY_GC=1."
        );
    }
    resolveDoToken({ source: "env", env: TOKEN_ENV });
    console.info(`[grapevine-live-registry-gc] run=${runId} region=${REGION} name=${name}`);
});

afterAll(async () => {
    if (KEEP) {
        console.warn(`[grapevine-live-registry-gc] GRAPEVINE_LIVE_KEEP=1; registry ${name} left installed`);
        return;
    }
    if (!created) {
        return;
    }
    await deleteContainerRegistry(name).catch(() => undefined);
    const deadline = Date.now() + 5 * 60 * 1000;
    for (;;) {
        const registries = await listContainerRegistries();
        if (!registries.some((registry) => registry.name === name) || Date.now() > deadline) {
            return;
        }
        await sleep(10_000);
    }
});

describe("live registry garbage collection", () => {
    it("runs a garbage collection to a terminal state and deletes the registry", async () => {
        const registry = await createContainerRegistry({
            name,
            subscription_tier_slug: "starter",
            region: REGION
        });
        created = true;
        expect(registry.name).toBe(name);

        const started = await runRegistryGarbageCollection(name);
        expect(started.uuid).toBeTruthy();

        const deadline = Date.now() + 25 * 60 * 1000;
        let status = started.status;
        while (!["succeeded", "failed", "cancelled"].includes(status ?? "")) {
            if (Date.now() > deadline) {
                throw new Error(`Timed out waiting for garbage collection (last status: ${status})`);
            }
            await sleep(15_000);
            const current = await getRegistryGarbageCollection(name, started.uuid);
            status = current.status;
        }
        expect(status).toBe("succeeded");

        await deleteContainerRegistry(name);
        created = false;
    }, 30 * 60 * 1000);
});
