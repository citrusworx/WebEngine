import { beforeEach, describe, expect, it, vi } from "vitest";
import { doList, doRequest } from "../client.js";
import {
    createCdnEndpoint,
    deleteCdnEndpoint,
    listCdnEndpoints,
    purgeCdnCache,
    resolveCdnOrigin,
    updateCdnEndpoint
} from "./cdn.js";

vi.mock("../client.js", () => ({
    doList: vi.fn(),
    doRequest: vi.fn()
}));

const mockedRequest = vi.mocked(doRequest);
const mockedList = vi.mocked(doList);

describe("digitalocean cdn", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("resolves a Space origin and strips a URL prefix", () => {
        expect(resolveCdnOrigin({ space: "juice-static", region: "nyc3" })).toBe(
            "juice-static.nyc3.digitaloceanspaces.com"
        );
        expect(resolveCdnOrigin({ origin: "https://assets.nyc3.digitaloceanspaces.com/index.html" })).toBe(
            "assets.nyc3.digitaloceanspaces.com"
        );
        expect(() => resolveCdnOrigin({ space: "juice-static" })).toThrow(/region/);
    });

    it("lists and creates CDN endpoints on /v2/cdn/endpoints", async () => {
        const endpoint = {
            id: "cdn-1",
            origin: "juice-static.nyc3.digitaloceanspaces.com",
            endpoint: "juice-static.nyc3.cdn.digitaloceanspaces.com",
            ttl: 3600,
            certificate_id: "cert-1",
            custom_domain: "static.example.com"
        };
        mockedList.mockResolvedValueOnce([endpoint]);
        await expect(listCdnEndpoints()).resolves.toEqual([endpoint]);
        expect(mockedList).toHaveBeenCalledWith("/cdn/endpoints", "endpoints");

        mockedRequest.mockResolvedValueOnce({ endpoint });
        await createCdnEndpoint({
            origin: endpoint.origin,
            ttl: 3600,
            certificate_id: "cert-1",
            custom_domain: "static.example.com"
        });
        expect(mockedRequest).toHaveBeenCalledWith({
            method: "POST",
            url: "/cdn/endpoints",
            data: {
                origin: "juice-static.nyc3.digitaloceanspaces.com",
                ttl: 3600,
                certificate_id: "cert-1",
                custom_domain: "static.example.com"
            }
        });

        mockedRequest.mockResolvedValueOnce(undefined);
        await deleteCdnEndpoint("cdn-1");
        expect(mockedRequest).toHaveBeenCalledWith({
            method: "DELETE",
            url: "/cdn/endpoints/cdn-1"
        });
    });

    it("updates mutable fields and purges cache", async () => {
        const updated = {
            id: "cdn-1",
            origin: "juice-static.nyc3.digitaloceanspaces.com",
            endpoint: "juice-static.nyc3.cdn.digitaloceanspaces.com",
            ttl: 600
        };
        mockedRequest.mockResolvedValueOnce({ endpoint: updated });
        await expect(updateCdnEndpoint("cdn-1", { ttl: 600 })).resolves.toEqual(updated);
        expect(mockedRequest).toHaveBeenCalledWith({
            method: "PUT",
            url: "/cdn/endpoints/cdn-1",
            data: { ttl: 600 }
        });

        mockedRequest.mockResolvedValueOnce(undefined);
        await purgeCdnCache("cdn-1");
        expect(mockedRequest).toHaveBeenCalledWith({
            method: "DELETE",
            url: "/cdn/endpoints/cdn-1/cache",
            data: { files: ["*"] }
        });

        mockedRequest.mockResolvedValueOnce(undefined);
        await purgeCdnCache("cdn-1", ["/index.html"]);
        expect(mockedRequest).toHaveBeenCalledWith({
            method: "DELETE",
            url: "/cdn/endpoints/cdn-1/cache",
            data: { files: ["/index.html"] }
        });
    });
});
