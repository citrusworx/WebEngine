/**
 * Opt-in live DOKS contract.
 *
 *   GRAPEVINE_LIVE=1 GRAPEVINE_LIVE_DOKS=1 \
 *   yarn workspace @citrusworx/grapevine test:live:doks
 *
 * Creates one small cluster, exercises kubeconfig/upgrade/node-pool/node
 * replacement, and deletes it.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
    createKubernetesCluster,
    deleteKubernetesCluster,
    deleteKubernetesNode,
    getKubernetesCluster,
    getKubeconfig,
    getNodePool,
    listKubernetesUpgrades,
    listNodePools,
    updateKubernetesNodePool,
    upgradeKubernetesCluster,
    type KubernetesCluster
} from "../providers/digitalocean/kubernetes/kubernetes.js";
import { resolveDoToken } from "../config/credentials.js";

const LIVE = process.env.GRAPEVINE_LIVE === "1";
const LIVE_DOKS = process.env.GRAPEVINE_LIVE_DOKS === "1";
const TOKEN_ENV = process.env.GRAPEVINE_LIVE_TOKEN_ENV?.trim() || "DO_TOKEN";
const REGION = process.env.GRAPEVINE_LIVE_REGION?.trim() || "nyc3";
const START_VERSION = process.env.GRAPEVINE_LIVE_DOKS_VERSION?.trim() || "1.36.6-do.0";
const TARGET_VERSION = process.env.GRAPEVINE_LIVE_DOKS_TARGET?.trim() || "1.37.2-do.0";
const SIZE = process.env.GRAPEVINE_LIVE_DOKS_SIZE?.trim() || "s-1vcpu-2gb";
const KEEP = process.env.GRAPEVINE_LIVE_KEEP === "1";
const runId = new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14) + "-" + Math.random().toString(36).slice(2, 7);

let clusterId: string | undefined;

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForCluster(
    predicate: (cluster: KubernetesCluster) => boolean,
    label: string,
    timeoutMs = 20 * 60 * 1000
): Promise<KubernetesCluster> {
    const deadline = Date.now() + timeoutMs;
    let current = await getKubernetesCluster(clusterId!);
    while (!predicate(current)) {
        if (Date.now() > deadline) {
            throw new Error(
                `Timed out waiting for ${label} on cluster ${clusterId} (state=${current.status?.state}, version=${current.version})`
            );
        }
        await sleep(20_000);
        current = await getKubernetesCluster(clusterId!);
    }
    return current;
}

beforeAll(() => {
    if (!LIVE || !LIVE_DOKS) {
        throw new Error("DOKS live tests are opt-in. Set GRAPEVINE_LIVE=1 and GRAPEVINE_LIVE_DOKS=1.");
    }
    resolveDoToken({ source: "env", env: TOKEN_ENV });
    console.info(
        `[grapevine-live-doks] run=${runId} region=${REGION} size=${SIZE} version=${START_VERSION} target=${TARGET_VERSION}`
    );
});

afterAll(async () => {
    if (KEEP) {
        console.warn(`[grapevine-live-doks] GRAPEVINE_LIVE_KEEP=1; cluster ${clusterId} left in ${REGION}`);
        return;
    }
    if (!clusterId) {
        return;
    }
    await deleteKubernetesCluster(clusterId).catch(() => undefined);
    const deadline = Date.now() + 15 * 60 * 1000;
    for (;;) {
        try {
            const current = await getKubernetesCluster(clusterId);
            if (current.status?.state === "deleted" || Date.now() > deadline) {
                return;
            }
        } catch {
            return;
        }
        await sleep(15_000);
    }
});

describe("live DOKS", () => {
    it("creates, reads kubeconfig, upgrades, updates a pool, replaces a node, and deletes", async () => {
        const cluster = await createKubernetesCluster({
            name: `gv-smoke-${runId}`,
            region: REGION,
            version: START_VERSION,
            node_pools: [{ name: "default", size: SIZE, count: 1 }]
        });
        clusterId = cluster.id;
        expect(clusterId).toBeTruthy();

        await waitForCluster(
            (value) => value.status?.state === "running",
            "cluster running",
            20 * 60 * 1000
        );

        const kubeconfig = await getKubeconfig(clusterId!);
        expect(kubeconfig).toContain("apiVersion: v1");
        expect(kubeconfig).toContain("clusters:");

        const upgrades = await listKubernetesUpgrades(clusterId!);
        const target = upgrades.find((upgrade) => upgrade.slug === TARGET_VERSION);
        expect(target).toBeDefined();
        if (target) {
            await upgradeKubernetesCluster(clusterId!, target.slug);
            await waitForCluster(
                (value) => value.version === target.slug && value.status?.state === "running",
                `upgrade to ${target.slug}`,
                25 * 60 * 1000
            );
        }

        const pools = await listNodePools(clusterId!);
        const pool = pools[0];
        expect(pool?.id).toBeTruthy();
        const poolId = pool.id!;
        await updateKubernetesNodePool(clusterId!, poolId, {
            name: pool.name,
            count: 1,
            auto_scale: true,
            min_nodes: 1,
            max_nodes: 2
        });
        const updated = await getNodePool(clusterId!, poolId);
        expect(updated.auto_scale).toBe(true);

        let node = updated.nodes?.[0];
        const deadline = Date.now() + 10 * 60 * 1000;
        while (!node && Date.now() < deadline) {
            await sleep(10_000);
            node = (await getNodePool(clusterId!, poolId)).nodes?.[0];
        }
        expect(node?.id).toBeTruthy();
        await deleteKubernetesNode(clusterId!, poolId, node!.id, { replace: true });

        let replaced = false;
        const replaceDeadline = Date.now() + 15 * 60 * 1000;
        while (Date.now() < replaceDeadline) {
            const current = await getNodePool(clusterId!, poolId);
            if ((current.nodes ?? []).some((candidate) => candidate.id !== node!.id)) {
                replaced = true;
                break;
            }
            await sleep(15_000);
        }
        expect(replaced).toBe(true);

        await deleteKubernetesCluster(clusterId!);
        clusterId = undefined;
    }, 45 * 60 * 1000);
});
