/**
 * Opt-in live custom-image import through YAML apply.
 *
 *   GRAPEVINE_LIVE=1 GRAPEVINE_LIVE_IMAGES=1 \
 *   yarn workspace @citrusworx/grapevine test:live:images
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { applyGrapeConfig } from "../config/apply.js";
import { destroyGrapeResources } from "../config/destroy.js";
import { diffGrapeConfig } from "../config/diff.js";
import { resolveDoToken } from "../config/credentials.js";
import { validateGrapeConfig, type GrapeConfig } from "../config/schema.js";
import { deleteImage, listPrivateImages } from "../providers/digitalocean/images/images.js";

const LIVE = process.env.GRAPEVINE_LIVE === "1";
const LIVE_IMAGES = process.env.GRAPEVINE_LIVE_IMAGES === "1";
const TOKEN_ENV = process.env.GRAPEVINE_LIVE_TOKEN_ENV?.trim() || "DO_TOKEN";
const REGION = process.env.GRAPEVINE_LIVE_REGION?.trim() || "nyc3";
const IMAGE_URL =
    process.env.GRAPEVINE_LIVE_IMAGE_URL?.trim() ||
    "https://cloud-images.ubuntu.com/minimal/releases/noble/release/ubuntu-24.04-minimal-cloudimg-amd64.img";
const KEEP = process.env.GRAPEVINE_LIVE_KEEP === "1";
const runId = new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14) + "-" + Math.random().toString(36).slice(2, 7);
const name = `gv-smoke-${runId}-img`;

let config: GrapeConfig | undefined;
let imageId: number | undefined;

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

beforeAll(() => {
    if (!LIVE || !LIVE_IMAGES) {
        throw new Error("Image live tests are opt-in. Set GRAPEVINE_LIVE=1 and GRAPEVINE_LIVE_IMAGES=1.");
    }
    resolveDoToken({ source: "env", env: TOKEN_ENV });
    config = validateGrapeConfig({
        provider: "digitalocean",
        region: REGION,
        resources: {
            images: [{ name, url: IMAGE_URL, region: REGION, distribution: "Ubuntu" }]
        }
    });
    console.info(`[grapevine-live-images] run=${runId} region=${REGION} name=${name}`);
});

afterAll(async () => {
    if (KEEP) {
        console.warn(`[grapevine-live-images] GRAPEVINE_LIVE_KEEP=1; image ${name} left in ${REGION}`);
        return;
    }
    if (imageId !== undefined) {
        await deleteImage(imageId).catch(() => undefined);
        return;
    }
    if (config) {
        await destroyGrapeResources({ config }).catch(() => undefined);
    }
});

describe("live custom image", () => {
    it("imports through resources.images, diffs, and deletes", async () => {
        const applied = await applyGrapeConfig(config!);
        expect(applied.images).toHaveLength(1);
        expect(applied.images[0]).toMatchObject({ name });
        expect(applied.images[0]?.status).toBe("available");
        imageId = applied.images[0]?.id;
        expect(typeof imageId).toBe("number");

        const diff = await diffGrapeConfig(config!);
        expect(diff.entries.find((entry) => entry.kind === "image" && entry.name === name)?.status).toBe(
            "adopt"
        );

        await destroyGrapeResources({ config: config! });
        imageId = undefined;

        const deadline = Date.now() + 5 * 60 * 1000;
        for (;;) {
            const images = await listPrivateImages();
            if (!images.some((image) => image.name === name)) {
                break;
            }
            if (Date.now() > deadline) {
                throw new Error(`Image ${name} still exists after destroy`);
            }
            await sleep(10_000);
        }
    }, 40 * 60 * 1000);
});
