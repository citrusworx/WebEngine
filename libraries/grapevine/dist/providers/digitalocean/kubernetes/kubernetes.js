import { doList, doRequest } from "../client.js";
import { cleanPayload } from "../utilities.js";
export async function listKubernetesClusters() {
    return doList("/kubernetes/clusters", "kubernetes_clusters");
}
export async function getKubernetesCluster(id) {
    const response = await doRequest({
        method: "GET",
        url: `/kubernetes/clusters/${id}`
    });
    return response.kubernetes_cluster;
}
export async function createKubernetesCluster(blueprint) {
    const response = await doRequest({
        method: "POST",
        url: "/kubernetes/clusters",
        data: cleanPayload({
            name: blueprint.name,
            region: blueprint.region,
            version: blueprint.version,
            vpc_uuid: blueprint.vpc_uuid,
            tags: blueprint.tags,
            node_pools: blueprint.node_pools
        })
    });
    return response.kubernetes_cluster;
}
export async function deleteKubernetesCluster(id) {
    await doRequest({
        method: "DELETE",
        url: `/kubernetes/clusters/${id}`
    });
}
export async function listNodePools(clusterId) {
    return doList(`/kubernetes/clusters/${clusterId}/node_pools`, "node_pools");
}
export async function getNodePool(clusterId, poolId) {
    const response = await doRequest({
        method: "GET",
        url: `/kubernetes/clusters/${clusterId}/node_pools/${poolId}`
    });
    return response.node_pool;
}
export async function createNodePool(clusterId, pool) {
    const response = await doRequest({
        method: "POST",
        url: `/kubernetes/clusters/${clusterId}/node_pools`,
        data: cleanPayload(pool)
    });
    return response.node_pool;
}
export async function deleteNodePool(clusterId, poolId) {
    await doRequest({
        method: "DELETE",
        url: `/kubernetes/clusters/${clusterId}/node_pools/${poolId}`
    });
}
/** GET kubeconfig as YAML text. */
export async function getKubeconfig(clusterId, options = {}) {
    return doRequest({
        method: "GET",
        url: `/kubernetes/clusters/${clusterId}/kubeconfig`,
        params: {
            expiry_seconds: options.expirySeconds,
            credentials_type: options.credentialsType
        }
    });
}
/** GET the versions this cluster can upgrade to. Empty when already current. */
export async function listKubernetesUpgrades(clusterId) {
    const response = await doRequest({
        method: "GET",
        url: `/kubernetes/clusters/${clusterId}/upgrades`
    });
    return response.available_upgrade_versions ?? [];
}
/** POST an immediate patch upgrade to `version`. */
export async function upgradeKubernetesCluster(clusterId, version) {
    await doRequest({
        method: "POST",
        url: `/kubernetes/clusters/${clusterId}/upgrade`,
        data: { version }
    });
}
/**
 * PUT a node pool update. `name` and `count` are required by DigitalOcean;
 * explicit empty arrays/null are preserved so a caller can clear tags/labels.
 */
export async function updateKubernetesNodePool(clusterId, poolId, update) {
    const data = {
        name: update.name,
        count: update.count
    };
    for (const key of ["tags", "labels", "taints", "auto_scale", "min_nodes", "max_nodes"]) {
        if (update[key] !== undefined) {
            data[key] = update[key];
        }
    }
    const response = await doRequest({
        method: "PUT",
        url: `/kubernetes/clusters/${clusterId}/node_pools/${poolId}`,
        data
    });
    return response.node_pool;
}
/**
 * DELETE a single node. This replaces the deprecated node-pool recycle
 * endpoint; pass `replace: true` for the recycle behavior.
 */
export async function deleteKubernetesNode(clusterId, poolId, nodeId, options = {}) {
    const params = {};
    if (options.skipDrain !== undefined) {
        params.skip_drain = options.skipDrain ? 1 : 0;
    }
    if (options.replace !== undefined) {
        params.replace = options.replace ? 1 : 0;
    }
    await doRequest({
        method: "DELETE",
        url: `/kubernetes/clusters/${clusterId}/node_pools/${poolId}/nodes/${nodeId}`,
        ...(Object.keys(params).length > 0 ? { params } : {})
    });
}
export async function listKubernetesOptions() {
    const response = await doRequest({
        method: "GET",
        url: "/kubernetes/options"
    });
    return {
        versions: response.options?.versions ?? [],
        regions: response.options?.regions ?? [],
        sizes: response.options?.sizes ?? []
    };
}
//# sourceMappingURL=kubernetes.js.map