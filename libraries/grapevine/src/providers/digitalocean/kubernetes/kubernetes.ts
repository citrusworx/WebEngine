import { doList, doRequest } from "../client.js";
import { cleanPayload } from "../utilities.js";

export interface KubernetesNodePoolTaint {
    key: string;
    value?: string;
    effect: "NoSchedule" | "PreferNoSchedule" | "NoExecute" | string;
}

export interface KubernetesNode {
    id: string;
    name?: string;
    status?: { state?: string };
    droplet_id?: string;
    created_at?: string;
    updated_at?: string;
}

export interface KubernetesNodePoolBlueprint {
    name: string;
    size: string;
    count: number;
    tags?: string[];
    labels?: Record<string, string> | null;
    taints?: KubernetesNodePoolTaint[];
    auto_scale?: boolean;
    min_nodes?: number;
    max_nodes?: number;
}

export interface KubernetesNodePool extends KubernetesNodePoolBlueprint {
    id?: string;
    nodes?: KubernetesNode[];
}

/** `PUT /node_pools/{id}` requires name and count; the rest are optional deltas. */
export interface KubernetesNodePoolUpdate {
    name: string;
    count: number;
    tags?: string[];
    labels?: Record<string, string> | null;
    taints?: KubernetesNodePoolTaint[];
    auto_scale?: boolean;
    min_nodes?: number;
    max_nodes?: number;
}

export interface KubernetesClusterBlueprint {
    name: string;
    region: string;
    version: string;
    vpc_uuid?: string;
    tags?: string[];
    node_pools: KubernetesNodePoolBlueprint[];
}

export interface KubernetesCluster {
    id: string;
    name: string;
    region: string;
    version: string;
    vpc_uuid?: string;
    tags?: string[];
    status?: { state?: string; message?: string };
    node_pools?: KubernetesNodePool[];
    created_at?: string;
    updated_at?: string;
}

export interface KubernetesVersionOption {
    slug: string;
    kubernetes_version?: string;
    supported_features?: string[];
}

export interface KubernetesOptions {
    versions: KubernetesVersionOption[];
    regions: Array<{ name?: string; slug: string }>;
    sizes: Array<{ name?: string; slug: string }>;
}

export async function listKubernetesClusters(): Promise<KubernetesCluster[]> {
    return doList<KubernetesCluster>("/kubernetes/clusters", "kubernetes_clusters");
}

export async function getKubernetesCluster(id: string): Promise<KubernetesCluster> {
    const response = await doRequest<{ kubernetes_cluster: KubernetesCluster }>({
        method: "GET",
        url: `/kubernetes/clusters/${id}`
    });
    return response.kubernetes_cluster;
}

export async function createKubernetesCluster(
    blueprint: KubernetesClusterBlueprint
): Promise<KubernetesCluster> {
    const response = await doRequest<{ kubernetes_cluster: KubernetesCluster }>({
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

export async function deleteKubernetesCluster(id: string): Promise<void> {
    await doRequest<void>({
        method: "DELETE",
        url: `/kubernetes/clusters/${id}`
    });
}

export async function listNodePools(clusterId: string): Promise<KubernetesNodePool[]> {
    return doList<KubernetesNodePool>(`/kubernetes/clusters/${clusterId}/node_pools`, "node_pools");
}

export async function getNodePool(clusterId: string, poolId: string): Promise<KubernetesNodePool> {
    const response = await doRequest<{ node_pool: KubernetesNodePool }>({
        method: "GET",
        url: `/kubernetes/clusters/${clusterId}/node_pools/${poolId}`
    });
    return response.node_pool;
}

export async function createNodePool(
    clusterId: string,
    pool: KubernetesNodePoolBlueprint
): Promise<KubernetesNodePool> {
    const response = await doRequest<{ node_pool: KubernetesNodePool }>({
        method: "POST",
        url: `/kubernetes/clusters/${clusterId}/node_pools`,
        data: cleanPayload(pool)
    });
    return response.node_pool;
}

export async function deleteNodePool(clusterId: string, poolId: string): Promise<void> {
    await doRequest<void>({
        method: "DELETE",
        url: `/kubernetes/clusters/${clusterId}/node_pools/${poolId}`
    });
}

export interface KubeconfigOptions {
    /** Token lifetime for token-based kubeconfigs. Omitted/0 uses the 7-day default. */
    expirySeconds?: number;
    /** `legacy`, `token`, or `sso`. Omitted uses the cluster default. */
    credentialsType?: "legacy" | "token" | "sso" | string;
}

/** GET kubeconfig as YAML text. */
export async function getKubeconfig(
    clusterId: string,
    options: KubeconfigOptions = {}
): Promise<string> {
    return doRequest<string>({
        method: "GET",
        url: `/kubernetes/clusters/${clusterId}/kubeconfig`,
        params: {
            expiry_seconds: options.expirySeconds,
            credentials_type: options.credentialsType
        }
    });
}

/** GET the versions this cluster can upgrade to. Empty when already current. */
export async function listKubernetesUpgrades(
    clusterId: string
): Promise<KubernetesVersionOption[]> {
    const response = await doRequest<{
        available_upgrade_versions?: KubernetesVersionOption[] | null;
    }>({
        method: "GET",
        url: `/kubernetes/clusters/${clusterId}/upgrades`
    });
    return response.available_upgrade_versions ?? [];
}

/** POST an immediate patch upgrade to `version`. */
export async function upgradeKubernetesCluster(clusterId: string, version: string): Promise<void> {
    await doRequest<void>({
        method: "POST",
        url: `/kubernetes/clusters/${clusterId}/upgrade`,
        data: { version }
    });
}

/**
 * PUT a node pool update. `name` and `count` are required by DigitalOcean;
 * explicit empty arrays/null are preserved so a caller can clear tags/labels.
 */
export async function updateKubernetesNodePool(
    clusterId: string,
    poolId: string,
    update: KubernetesNodePoolUpdate
): Promise<KubernetesNodePool> {
    const data: Record<string, unknown> = {
        name: update.name,
        count: update.count
    };
    for (const key of ["tags", "labels", "taints", "auto_scale", "min_nodes", "max_nodes"] as const) {
        if (update[key] !== undefined) {
            data[key] = update[key];
        }
    }
    const response = await doRequest<{ node_pool: KubernetesNodePool }>({
        method: "PUT",
        url: `/kubernetes/clusters/${clusterId}/node_pools/${poolId}`,
        data
    });
    return response.node_pool;
}

export interface DeleteKubernetesNodeOptions {
    /** Skip draining before deletion. Default false. */
    skipDrain?: boolean;
    /** Replace the deleted node with a fresh one. Default false. */
    replace?: boolean;
}

/**
 * DELETE a single node. This replaces the deprecated node-pool recycle
 * endpoint; pass `replace: true` for the recycle behavior.
 */
export async function deleteKubernetesNode(
    clusterId: string,
    poolId: string,
    nodeId: string,
    options: DeleteKubernetesNodeOptions = {}
): Promise<void> {
    const params: Record<string, number> = {};
    if (options.skipDrain !== undefined) {
        params.skip_drain = options.skipDrain ? 1 : 0;
    }
    if (options.replace !== undefined) {
        params.replace = options.replace ? 1 : 0;
    }
    await doRequest<void>({
        method: "DELETE",
        url: `/kubernetes/clusters/${clusterId}/node_pools/${poolId}/nodes/${nodeId}`,
        ...(Object.keys(params).length > 0 ? { params } : {})
    });
}

export async function listKubernetesOptions(): Promise<KubernetesOptions> {
    const response = await doRequest<{ options?: Partial<KubernetesOptions> }>({
        method: "GET",
        url: "/kubernetes/options"
    });
    return {
        versions: response.options?.versions ?? [],
        regions: response.options?.regions ?? [],
        sizes: response.options?.sizes ?? []
    };
}
