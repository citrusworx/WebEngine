/**
 * Opt-in live App Platform create-only guard.
 *
 *   GRAPEVINE_LIVE=1 GRAPEVINE_LIVE_APPS=1 \
 *   yarn workspace @citrusworx/grapevine test:live:apps
 *
 * Creates one small nginx app, asserts a second apply refuses the duplicate
 * name before creating, then deletes the app.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { applyGrapeConfig } from "../config/apply.js";
import { destroyGrapeResources } from "../config/destroy.js";
import { resolveDoToken } from "../config/credentials.js";
import { validateGrapeConfig, type GrapeConfig } from "../config/schema.js";
import { listApps } from "../providers/digitalocean/apps/apps.js";

const LIVE = process.env.GRAPEVINE_LIVE === "1";
const LIVE_APPS = process.env.GRAPEVINE_LIVE_APPS === "1";
const TOKEN_ENV = process.env.GRAPEVINE_LIVE_TOKEN_ENV?.trim() || "DO_TOKEN";
const KEEP = process.env.GRAPEVINE_LIVE_KEEP === "1";
const runId = new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14) + "-" + Math.random().toString(36).slice(2, 7);
const name = `gv-${runId}-app`.toLowerCase().slice(0, 32);

let config: GrapeConfig | undefined;
let created = false;

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForAppGone(timeoutMs = 8 * 60 * 1000): Promise<void> {
    const deadline = Date.now() + timeoutMs;
    for (;;) {
        const apps = await listApps();
        if (!apps.some((app) => app.spec.name === name)) {
            return;
        }
        if (Date.now() > deadline) {
            throw new Error(`App ${name} still exists after destroy`);
        }
        await sleep(10_000);
    }
}

beforeAll(() => {
    if (!LIVE || !LIVE_APPS) {
        throw new Error("App Platform live tests are opt-in. Set GRAPEVINE_LIVE=1 and GRAPEVINE_LIVE_APPS=1.");
    }
    resolveDoToken({ source: "env", env: TOKEN_ENV });
    config = validateGrapeConfig({
        provider: "digitalocean",
        region: "nyc",
        resources: {
            apps: [
                {
                    spec: {
                        name,
                        region: "nyc",
                        services: [
                            {
                                name: "web",
                                image: { registry_type: "DOCKER_HUB", repository: "nginx", tag: "alpine" },
                                http_port: 80,
                                instance_count: 1,
                                instance_size_slug: "basic-xxs",
                                health_check: { http_path: "/" }
                            }
                        ]
                    }
                }
            ]
        }
    });
    console.info(`[grapevine-live-apps] run=${runId} app=${name}`);
});

afterAll(async () => {
    if (KEEP) {
        console.warn(`[grapevine-live-apps] GRAPEVINE_LIVE_KEEP=1; app ${name} left installed`);
        return;
    }
    if (created && config) {
        await destroyGrapeResources({ config }).catch(() => undefined);
        await waitForAppGone().catch(() => undefined);
    }
});

describe("live App Platform create-only guard", () => {
    it("creates once, refuses a second apply by name, and destroys", async () => {
        const first = await applyGrapeConfig(config!);
        created = true;
        expect(first.apps).toHaveLength(1);
        expect(first.apps[0]).toMatchObject({ name });

        await expect(applyGrapeConfig(config!)).rejects.toThrow(
            new RegExp(`App "${name}" already exists`)
        );

        await destroyGrapeResources({ config: config! });
        created = false;
        await waitForAppGone();
    }, 15 * 60 * 1000);
});
