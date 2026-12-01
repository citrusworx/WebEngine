import { beforeEach, describe, expect, it, vi } from "vitest";
import { DigitalOceanError, doList, doRequest } from "../client.js";
import {
    createContainerRegistry,
    deleteContainerRegistry,
    deleteRegistryRepository,
    getActiveRegistryGarbageCollection,
    getContainerRegistry,
    getRegistryGarbageCollection,
    listContainerRegistries,
    listRegistryGarbageCollections,
    listRegistryRepositories,
    runRegistryGarbageCollection
} from "./registry.js";

vi.mock("../client.js", async (importOriginal) => {
    const actual = await importOriginal<typeof import("../client.js")>();
    return { ...actual, doRequest: vi.fn(), doList: vi.fn() };
});

const mockedRequest = vi.mocked(doRequest);
const mockedList = vi.mocked(doList);

const registry = {
    name: "example",
    region: "fra1",
    storage_usage_bytes: 100
};

describe("digitalocean registry", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("lists registries and gets one by name", async () => {
        mockedRequest.mockResolvedValueOnce({ registries: [registry] });
        await expect(getContainerRegistry()).resolves.toEqual(registry);
        expect(mockedRequest).toHaveBeenLastCalledWith({ method: "GET", url: "/registries" });

        mockedRequest.mockResolvedValueOnce({ registry });
        await expect(getContainerRegistry("example")).resolves.toEqual(registry);
        expect(mockedRequest).toHaveBeenLastCalledWith({
            method: "GET",
            url: "/registries/example"
        });

        mockedRequest.mockResolvedValueOnce({ registries: [registry] });
        await expect(listContainerRegistries()).resolves.toEqual([registry]);
    });

    it("returns null when a registry is absent", async () => {
        mockedRequest.mockRejectedValueOnce(
            new DigitalOceanError("not found", { status: 404 })
        );
        await expect(getContainerRegistry("missing")).resolves.toBeNull();
    });

    it("creates and deletes a registry", async () => {
        mockedRequest.mockResolvedValueOnce({ registry });
        await createContainerRegistry({
            name: "example",
            subscription_tier_slug: "basic",
            region: "fra1"
        });
        expect(mockedRequest).toHaveBeenLastCalledWith({
            method: "POST",
            url: "/registries",
            data: { name: "example", subscription_tier_slug: "basic", region: "fra1" }
        });

        mockedRequest.mockResolvedValueOnce(undefined);
        await deleteContainerRegistry("example");
        expect(mockedRequest).toHaveBeenLastCalledWith({
            method: "DELETE",
            url: "/registries/example"
        });
    });

    it("lists and deletes repositories on repositoriesV2", async () => {
        mockedList.mockResolvedValueOnce([{ name: "repo-1" }]);
        await expect(listRegistryRepositories("example")).resolves.toEqual([{ name: "repo-1" }]);
        expect(mockedList).toHaveBeenCalledWith("/registries/example/repositoriesV2", "repositories");

        mockedRequest.mockResolvedValueOnce(undefined);
        await deleteRegistryRepository("example", "repo-1");
        expect(mockedRequest).toHaveBeenLastCalledWith({
            method: "DELETE",
            url: "/registries/example/repositories/repo-1"
        });
    });

    it("runs, reads, and lists garbage collections", async () => {
        const gc = { uuid: "gc-1", registry_name: "example", status: "requested" };
        mockedRequest.mockResolvedValueOnce({ garbage_collection: gc });
        await runRegistryGarbageCollection("example", "unreferenced blobs only");
        expect(mockedRequest).toHaveBeenLastCalledWith({
            method: "POST",
            url: "/registries/example/garbage-collection",
            data: { type: "unreferenced blobs only" }
        });

        mockedRequest.mockResolvedValueOnce({ garbage_collection: gc });
        await expect(getActiveRegistryGarbageCollection("example")).resolves.toEqual(gc);

        mockedRequest.mockRejectedValueOnce(
            new DigitalOceanError("not found", { status: 404 })
        );
        await expect(getActiveRegistryGarbageCollection("example")).resolves.toBeNull();

        mockedList.mockResolvedValueOnce([gc]);
        await expect(getRegistryGarbageCollection("example", "gc-1")).resolves.toEqual(gc);
        expect(mockedList).toHaveBeenCalledWith(
            "/registries/example/garbage-collections",
            "garbage_collections"
        );

        mockedList.mockResolvedValueOnce([]);
        await expect(getRegistryGarbageCollection("example", "missing")).rejects.toThrow(
            /Garbage collection missing not found/
        );

        mockedList.mockResolvedValueOnce([gc]);
        await expect(listRegistryGarbageCollections("example")).resolves.toEqual([gc]);
        expect(mockedList).toHaveBeenCalledWith(
            "/registries/example/garbage-collections",
            "garbage_collections"
        );
    });
});
