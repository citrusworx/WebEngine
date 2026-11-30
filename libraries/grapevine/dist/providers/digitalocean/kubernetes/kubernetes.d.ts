export interface KubernetesNodePoolTaint {
    key: string;
    value?: string;
    effect: "NoSchedule" | "PreferNoSchedule" | "NoExecute" | string;
}
export interface KubernetesNode {
    id: string;
    name?: string;
    status?: {
        state?: string;
    };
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
    status?: {
        state?: string;
        message?: string;
    };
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
    regions: Array<{
        name?: string;
        slug: string;
    }>;
    sizes: Array<{
        name?: string;
        slug: string;
    }>;
}
export declare function listKubernetesClusters(): Promise<KubernetesCluster[]>;
export declare function getKubernetesCluster(id: string): Promise<KubernetesCluster>;
export declare function createKubernetesCluster(blueprint: KubernetesClusterBlueprint): Promise<KubernetesCluster>;
export declare function deleteKubernetesCluster(id: string): Promise<void>;
export declare function listNodePools(clusterId: string): Promise<KubernetesNodePool[]>;
export declare function getNodePool(clusterId: string, poolId: string): Promise<KubernetesNodePool>;
export declare function createNodePool(clusterId: string, pool: KubernetesNodePoolBlueprint): Promise<KubernetesNodePool>;
export declare function deleteNodePool(clusterId: string, poolId: string): Promise<void>;
export interface KubeconfigOptions {
    /** Token lifetime for token-based kubeconfigs. Omitted/0 uses the 7-day default. */
    expirySeconds?: number;
    /** `legacy`, `token`, or `sso`. Omitted uses the cluster default. */
    credentialsType?: "legacy" | "token" | "sso" | string;
}
/** GET kubeconfig as YAML text. */
export declare function getKubeconfig(clusterId: string, options?: KubeconfigOptions): Promise<string>;
/** GET the versions this cluster can upgrade to. Empty when already current. */
export declare function listKubernetesUpgrades(clusterId: string): Promise<KubernetesVersionOption[]>;
/** POST an immediate patch upgrade to `version`. */
export declare function upgradeKubernetesCluster(clusterId: string, version: string): Promise<void>;
/**
 * PUT a node pool update. `name` and `count` are required by DigitalOcean;
 * explicit empty arrays/null are preserved so a caller can clear tags/labels.
 */
export declare function updateKubernetesNodePool(clusterId: string, poolId: string, update: KubernetesNodePoolUpdate): Promise<KubernetesNodePool>;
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
export declare function deleteKubernetesNode(clusterId: string, poolId: string, nodeId: string, options?: DeleteKubernetesNodeOptions): Promise<void>;
export declare function listKubernetesOptions(): Promise<KubernetesOptions>;
