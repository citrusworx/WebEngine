import { beforeEach, describe, expect, it, vi } from "vitest";
import { doRequest } from "../client.js";
import {
    deleteKubernetesNode,
    getKubeconfig,
    listKubernetesUpgrades,
    updateKubernetesNodePool,
    upgradeKubernetesCluster
} from "./kubernetes.js";

vi.mock("../client.js", () => ({
    doList: vi.fn(),
    doRequest: vi.fn()
}));

const mockedRequest = vi.mocked(doRequest);

describe("digitalocean kubernetes day-two", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("downloads kubeconfig YAML with optional expiry and credentials type", async () => {
        mockedRequest.mockResolvedValueOnce("apiVersion: v1\nkind: Config\n");

        await expect(
            getKubeconfig("cluster-1", { expirySeconds: 3600, credentialsType: "token" })
        ).resolves.toBe("apiVersion: v1\nkind: Config\n");
        expect(mockedRequest).toHaveBeenCalledWith({
            method: "GET",
            url: "/kubernetes/clusters/cluster-1/kubeconfig",
            params: { expiry_seconds: 3600, credentials_type: "token" }
        });
    });

    it("lists available upgrades and treats null as empty", async () => {
        mockedRequest.mockResolvedValueOnce({
            available_upgrade_versions: [{ slug: "1.31.1-do.0", kubernetes_version: "1.31.1" }]
        });
        await expect(listKubernetesUpgrades("cluster-1")).resolves.toEqual([
            { slug: "1.31.1-do.0", kubernetes_version: "1.31.1" }
        ]);

        mockedRequest.mockResolvedValueOnce({ available_upgrade_versions: null });
        await expect(listKubernetesUpgrades("cluster-1")).resolves.toEqual([]);
    });

    it("starts a patch upgrade", async () => {
        mockedRequest.mockResolvedValueOnce(undefined);

        await upgradeKubernetesCluster("cluster-1", "1.31.1-do.0");

        expect(mockedRequest).toHaveBeenCalledWith({
            method: "POST",
            url: "/kubernetes/clusters/cluster-1/upgrade",
            data: { version: "1.31.1-do.0" }
        });
    });

    it("updates autoscaling and preserves explicit null labels", async () => {
        const nodePool = {
            id: "pool-1",
            name: "web",
            size: "s-1vcpu-2gb",
            count: 3,
            auto_scale: true,
            min_nodes: 2,
            max_nodes: 5
        };
        mockedRequest.mockResolvedValueOnce({ node_pool: nodePool });

        await expect(
            updateKubernetesNodePool("cluster-1", "pool-1", {
                name: "web",
                count: 3,
                labels: null,
                auto_scale: true,
                min_nodes: 2,
                max_nodes: 5
            })
        ).resolves.toEqual(nodePool);
        expect(mockedRequest).toHaveBeenCalledWith({
            method: "PUT",
            url: "/kubernetes/clusters/cluster-1/node_pools/pool-1",
            data: {
                name: "web",
                count: 3,
                labels: null,
                auto_scale: true,
                min_nodes: 2,
                max_nodes: 5
            }
        });
    });

    it("deletes a node with drain/replace flags, or without params", async () => {
        mockedRequest.mockResolvedValueOnce(undefined);
        await deleteKubernetesNode("cluster-1", "pool-1", "node-1", {
            skipDrain: true,
            replace: true
        });
        expect(mockedRequest).toHaveBeenCalledWith({
            method: "DELETE",
            url: "/kubernetes/clusters/cluster-1/node_pools/pool-1/nodes/node-1",
            params: { skip_drain: 1, replace: 1 }
        });

        mockedRequest.mockResolvedValueOnce(undefined);
        await deleteKubernetesNode("cluster-1", "pool-1", "node-2");
        expect(mockedRequest).toHaveBeenLastCalledWith({
            method: "DELETE",
            url: "/kubernetes/clusters/cluster-1/node_pools/pool-1/nodes/node-2"
        });
    });
});
