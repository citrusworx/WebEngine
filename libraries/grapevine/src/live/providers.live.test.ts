/**
 * Opt-in live contract test for the newer provider paths.
 *
 *   GRAPEVINE_LIVE=1 DO_TOKEN=dop_v1_... \
 *   yarn workspace @citrusworx/grapevine test:live -- src/live/providers.live.test.ts
 *
 * Creates and destroys real resources: a droplet, a volume, a Functions
 * namespace, and (when GRAPEVINE_LIVE_REGISTRY=1) a basic container registry.
 * Spaces/CDN, DOKS, and custom image import are intentionally skipped here.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
    createDroplet,
    deleteDroplet,
    getDroplet
} from "../providers/digitalocean/droplet/droplet.js";
import {
    createVolume,
    deleteVolume,
    detachVolume,
    attachVolume,
    getVolume,
    resizeVolume,
    waitForVolumeAction
} from "../providers/digitalocean/volumes/volumes.js";
import {
    createFunctionAccessKey,
    createFunctionNamespace,
    deleteFunctionAccessKey,
    deleteFunctionNamespace,
    listFunctionAccessKeys,
    updateFunctionAccessKey
} from "../providers/digitalocean/functions/functions.js";
import {
    createContainerRegistry,
    deleteContainerRegistry,
    listContainerRegistries
} from "../providers/digitalocean/registry/registry.js";
import { resolveDoToken } from "../config/credentials.js";

const LIVE = process.env.GRAPEVINE_LIVE === "1";
const REGISTRY = process.env.GRAPEVINE_LIVE_REGISTRY === "1";
const TOKEN_ENV = process.env.GRAPEVINE_LIVE_TOKEN_ENV?.trim() || "DO_TOKEN";
const REGION = process.env.GRAPEVINE_LIVE_REGION?.trim() || "nyc3";
const FUNCTIONS_REGION = process.env.GRAPEVINE_LIVE_FUNCTIONS_REGION?.trim() || "nyc1";
const VOLUME = process.env.GRAPEVINE_LIVE_VOLUME !== "0";
const runId = new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14) + "-" + Math.random().toString(36).slice(2, 7);

let volumeId: string | undefined;
let dropletId: number | undefined;
let namespaceId: string | undefined;
let keyId: string | undefined;
let registryName: string | undefined;

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForDropletActive(id: number, timeoutMs = 5 * 60 * 1000): Promise<void> {
    const deadline = Date.now() + timeoutMs;
    let current = await getDroplet(id);
    while (current.status !== "active") {
        if (Date.now() > deadline) {
            throw new Error(`Timed out waiting for droplet ${id} (last status: ${current.status})`);
        }
        await sleep(5_000);
        current = await getDroplet(id);
    }
}

async function waitForVolumeSize(id: string, minimum: number, timeoutMs = 2 * 60 * 1000): Promise<void> {
    const deadline = Date.now() + timeoutMs;
    let current = await getVolume(id);
    while (current.size_gigabytes < minimum) {
        if (Date.now() > deadline) {
            throw new Error(
                `Timed out waiting for volume ${id} to reach ${minimum} GB (last ${current.size_gigabytes} GB)`
            );
        }
        await sleep(5_000);
        current = await getVolume(id);
    }
}

beforeAll(() => {
    if (!LIVE) {
        throw new Error("Live tests are opt-in. Set GRAPEVINE_LIVE=1.");
    }
    resolveDoToken({ source: "env", env: TOKEN_ENV });
    console.info(
        `[grapevine-live-providers] run=${runId} region=${REGION} registry=${REGISTRY ? "on" : "off"}`
    );
});

afterAll(async () => {
    if (keyId && namespaceId) {
        await deleteFunctionAccessKey(namespaceId, keyId).catch(() => undefined);
    }
    if (namespaceId) {
        await deleteFunctionNamespace(namespaceId).catch(() => undefined);
    }
    if (registryName) {
        await deleteContainerRegistry(registryName).catch(() => undefined);
    }
    if (dropletId !== undefined) {
        await deleteDroplet(dropletId).catch(() => undefined);
    }
    if (volumeId) {
        await deleteVolume(volumeId).catch(() => undefined);
    }
});

describe("live provider contract", () => {
    it.skipIf(!VOLUME)("resizes, attaches, and detaches a volume on a real droplet", async () => {
        const volume = await createVolume({
            name: `gv-smoke-${runId}-vol`,
            region: REGION,
            size_gigabytes: 10
        });
        volumeId = volume.id;

        const resize = await resizeVolume(volume.id, 11, { region: REGION });
        await waitForVolumeAction(volume.id, resize.id);
        await waitForVolumeSize(volume.id, 11);

        const droplet = await createDroplet({
            name: `gv-smoke-${runId}-web`,
            region: REGION,
            size: "s-1vcpu-1gb",
            image: "ubuntu-24-04-x64"
        });
        dropletId = droplet.id;
        expect(typeof dropletId).toBe("number");
        await waitForDropletActive(dropletId!);

        const attach = await attachVolume(volume.id, dropletId!, { region: REGION });
        await waitForVolumeAction(volume.id, attach.id);
        await expect(getVolume(volume.id)).resolves.toMatchObject({
            droplet_ids: expect.arrayContaining([dropletId])
        });

        const detach = await detachVolume(volume.id, dropletId!, { region: REGION });
        await waitForVolumeAction(volume.id, detach.id);
        const detached = await getVolume(volume.id);
        expect(detached.droplet_ids ?? []).not.toContain(dropletId);
    });

    it("creates and deletes a Functions namespace access key", async () => {
        const namespace = await createFunctionNamespace({
            region: FUNCTIONS_REGION,
            label: `gv-smoke-${runId}`
        });
        namespaceId = namespace.namespace;
        expect(namespaceId).toBeTruthy();

        const key = await createFunctionAccessKey(namespaceId!, {
            name: `gv-smoke-${runId}-key`,
            expires_in: "1h"
        });
        keyId = key.id;
        expect(key.secret).toBeTruthy();

        const keys = await listFunctionAccessKeys(namespaceId!);
        expect(keys.some((entry) => entry.id === key.id)).toBe(true);

        await updateFunctionAccessKey(namespaceId!, key.id, `gv-smoke-${runId}-renamed`);
        await deleteFunctionAccessKey(namespaceId!, key.id);
        keyId = undefined;

        await deleteFunctionNamespace(namespaceId!);
        namespaceId = undefined;
    });

    it.skipIf(!REGISTRY)("creates, lists, and deletes a container registry", async () => {
        registryName = `gv-smoke-${runId}`.toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(0, 63);
        const registry = await createContainerRegistry({
            name: registryName,
            subscription_tier_slug: "basic",
            region: REGION
        });
        expect(registry.name).toBe(registryName);

        const listed = await listContainerRegistries();
        expect(listed.some((entry) => entry.name === registryName)).toBe(true);

        await deleteContainerRegistry(registryName);
        registryName = undefined;
    });
});
