import { DigitalOceanError, doList, doRequest } from "../client.js";
import { cleanPayload } from "../utilities.js";
/** GET `/registries`, or `/registries/{name}` when a name is supplied. */
export async function getContainerRegistry(name) {
    try {
        if (name) {
            const response = await doRequest({
                method: "GET",
                url: `/registries/${encodeURIComponent(name)}`
            });
            return response.registry ?? null;
        }
        const response = await doRequest({
            method: "GET",
            url: "/registries"
        });
        return response.registries?.[0] ?? null;
    }
    catch (error) {
        if (error instanceof DigitalOceanError && error.status === 404) {
            return null;
        }
        throw error;
    }
}
export async function listContainerRegistries() {
    const response = await doRequest({
        method: "GET",
        url: "/registries"
    });
    return response.registries ?? [];
}
export async function createContainerRegistry(blueprint) {
    const response = await doRequest({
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
export async function deleteContainerRegistry(name) {
    await doRequest({
        method: "DELETE",
        url: `/registries/${encodeURIComponent(name)}`
    });
}
export async function listRegistryRepositories(registryName) {
    return doList(`/registries/${encodeURIComponent(registryName)}/repositoriesV2`, "repositories");
}
export async function deleteRegistryRepository(registryName, repositoryName) {
    await doRequest({
        method: "DELETE",
        url: `/registries/${encodeURIComponent(registryName)}/repositories/${encodeURIComponent(repositoryName)}`
    });
}
/** POST the active garbage collection. `type` defaults to DigitalOcean's default when omitted. */
export async function runRegistryGarbageCollection(registryName, type) {
    const response = await doRequest({
        method: "POST",
        url: `/registries/${encodeURIComponent(registryName)}/garbage-collection`,
        ...(type ? { data: { type } } : {})
    });
    return response.garbage_collection;
}
/** GET the currently active garbage collection; null when none is running. */
export async function getActiveRegistryGarbageCollection(registryName) {
    try {
        const response = await doRequest({
            method: "GET",
            url: `/registries/${encodeURIComponent(registryName)}/garbage-collection`
        });
        return response.garbage_collection ?? null;
    }
    catch (error) {
        if (error instanceof DigitalOceanError && error.status === 404) {
            return null;
        }
        throw error;
    }
}
export async function listRegistryGarbageCollections(registryName) {
    return doList(`/registries/${encodeURIComponent(registryName)}/garbage-collections`, "garbage_collections");
}
/**
 * Read one garbage collection from the history list. The single-GC path is a
 * `PUT` cancel operation, not a GET.
 */
export async function getRegistryGarbageCollection(registryName, uuid) {
    const all = await listRegistryGarbageCollections(registryName);
    const match = all.find((collection) => collection.uuid === uuid);
    if (!match) {
        throw new DigitalOceanError(`Garbage collection ${uuid} not found`, { status: 404 });
    }
    return match;
}
//# sourceMappingURL=registry.js.map