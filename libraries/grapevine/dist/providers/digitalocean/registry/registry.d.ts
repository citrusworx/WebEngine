/** One container registry per DigitalOcean team on the legacy endpoint; the multi-registry API lists several. */
export interface ContainerRegistry {
    name: string;
    created_at?: string;
    region?: string;
    storage_usage_bytes?: number;
    storage_usage_bytes_updated_at?: string;
}
export interface ContainerRegistryBlueprint {
    name: string;
    subscription_tier_slug?: "starter" | "basic" | "professional" | string;
    region?: string;
    insights?: {
        logs?: boolean;
    };
}
export interface RegistryRepository {
    registry_name?: string;
    name: string;
    latest_tag?: {
        tag?: string;
        compressed_size_bytes?: number;
    };
    latest_manifest?: {
        digest?: string;
        compressed_size_bytes?: number;
    };
    tag_count?: number;
    manifest_count?: number;
}
export type RegistryGarbageCollectionType = "untagged manifests only" | "unreferenced blobs only" | "untagged manifests and unreferenced blobs";
export interface RegistryGarbageCollection {
    uuid: string;
    registry_name?: string;
    status?: string;
    created_at?: string;
    updated_at?: string;
    blobs_deleted?: number;
    freed_bytes?: number;
}
/** GET `/registries`, or `/registries/{name}` when a name is supplied. */
export declare function getContainerRegistry(name?: string): Promise<ContainerRegistry | null>;
export declare function listContainerRegistries(): Promise<ContainerRegistry[]>;
export declare function createContainerRegistry(blueprint: ContainerRegistryBlueprint): Promise<ContainerRegistry>;
export declare function deleteContainerRegistry(name: string): Promise<void>;
export declare function listRegistryRepositories(registryName: string): Promise<RegistryRepository[]>;
export declare function deleteRegistryRepository(registryName: string, repositoryName: string): Promise<void>;
/** POST the active garbage collection. `type` defaults to DigitalOcean's default when omitted. */
export declare function runRegistryGarbageCollection(registryName: string, type?: RegistryGarbageCollectionType): Promise<RegistryGarbageCollection>;
/** GET the currently active garbage collection; null when none is running. */
export declare function getActiveRegistryGarbageCollection(registryName: string): Promise<RegistryGarbageCollection | null>;
export declare function listRegistryGarbageCollections(registryName: string): Promise<RegistryGarbageCollection[]>;
/**
 * Read one garbage collection from the history list. The single-GC path is a
 * `PUT` cancel operation, not a GET.
 */
export declare function getRegistryGarbageCollection(registryName: string, uuid: string): Promise<RegistryGarbageCollection>;
