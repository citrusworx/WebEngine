import { DigitalOceanError, doList, doRequest } from "../client.js";
import { cleanPayload } from "../utilities.js";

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
    insights?: { logs?: boolean };
}

export interface RegistryRepository {
    registry_name?: string;
    name: string;
    latest_tag?: { tag?: string; compressed_size_bytes?: number };
    latest_manifest?: { digest?: string; compressed_size_bytes?: number };
    tag_count?: number;
    manifest_count?: number;
}

export type RegistryGarbageCollectionType =
    | "untagged manifests only"
    | "unreferenced blobs only"
    | "untagged manifests and unreferenced blobs";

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
export async function getContainerRegistry(name?: string): Promise<ContainerRegistry | null> {
    try {
        if (name) {
            const response = await doRequest<{ registry: ContainerRegistry }>({
                method: "GET",
                url: `/registries/${encodeURIComponent(name)}`
            });
            return response.registry ?? null;
        }
        const response = await doRequest<{ registries?: ContainerRegistry[] }>({
            method: "GET",
            url: "/registries"
        });
        return response.registries?.[0] ?? null;
    } catch (error) {
        if (error instanceof DigitalOceanError && error.status === 404) {
            return null;
        }
        throw error;
    }
}

export async function listContainerRegistries(): Promise<ContainerRegistry[]> {
    const response = await doRequest<{ registries?: ContainerRegistry[] }>({
        method: "GET",
        url: "/registries"
    });
    return response.registries ?? [];
}

export async function createContainerRegistry(
    blueprint: ContainerRegistryBlueprint
): Promise<ContainerRegistry> {
    const response = await doRequest<{ registry: ContainerRegistry }>({
        method: "POST",
        url: "/registries",
        data: cleanPayload({
            name: blueprint.name,
            subscription_tier_slug: blueprint.subscription_tier_slug,
            region: blueprint.region,
            insights: blueprint.insights
        })
    });
    return response.registry;
}

export async function deleteContainerRegistry(name: string): Promise<void> {
    await doRequest<void>({
        method: "DELETE",
        url: `/registries/${encodeURIComponent(name)}`
    });
}

export async function listRegistryRepositories(registryName: string): Promise<RegistryRepository[]> {
    return doList<RegistryRepository>(
        `/registries/${encodeURIComponent(registryName)}/repositoriesV2`,
        "repositories"
    );
}

export async function deleteRegistryRepository(
    registryName: string,
    repositoryName: string
): Promise<void> {
    await doRequest<void>({
        method: "DELETE",
        url: `/registries/${encodeURIComponent(registryName)}/repositories/${encodeURIComponent(repositoryName)}`
    });
}

/** POST the active garbage collection. `type` defaults to DigitalOcean's default when omitted. */
export async function runRegistryGarbageCollection(
    registryName: string,
    type?: RegistryGarbageCollectionType
): Promise<RegistryGarbageCollection> {
    const response = await doRequest<{ garbage_collection: RegistryGarbageCollection }>({
        method: "POST",
        url: `/registries/${encodeURIComponent(registryName)}/garbage-collection`,
        ...(type ? { data: { type } } : {})
    });
    return response.garbage_collection;
}

/** GET the currently active garbage collection; null when none is running. */
export async function getActiveRegistryGarbageCollection(
    registryName: string
): Promise<RegistryGarbageCollection | null> {
    try {
        const response = await doRequest<{ garbage_collection: RegistryGarbageCollection }>({
            method: "GET",
            url: `/registries/${encodeURIComponent(registryName)}/garbage-collection`
        });
        return response.garbage_collection ?? null;
    } catch (error) {
        if (error instanceof DigitalOceanError && error.status === 404) {
            return null;
        }
        throw error;
    }
}

export async function listRegistryGarbageCollections(
    registryName: string
): Promise<RegistryGarbageCollection[]> {
    return doList<RegistryGarbageCollection>(
        `/registries/${encodeURIComponent(registryName)}/garbage-collections`,
        "garbage_collections"
    );
}

/**
 * Read one garbage collection from the history list. The single-GC path is a
 * `PUT` cancel operation, not a GET.
 */
export async function getRegistryGarbageCollection(
    registryName: string,
    uuid: string
): Promise<RegistryGarbageCollection> {
    const all = await listRegistryGarbageCollections(registryName);
    const match = all.find((collection) => collection.uuid === uuid);
    if (!match) {
        throw new DigitalOceanError(`Garbage collection ${uuid} not found`, { status: 404 });
    }
    return match;
}
