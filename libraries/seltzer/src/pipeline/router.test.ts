import { describe, expect, it } from "vitest";
import type { ResponseData } from "../core/response.js";
import { allowedMethods, compileRoute, comparePathRank, matchRoute, paramsFromMatch, rankPath } from "./router.js";

const ok =
    (label: string) =>
    (): ResponseData => ({ body: { route: label } });

describe("path rank", () => {
    it("ranks static prefixes ahead of :id", () => {
        expect(comparePathRank(rankPath("/api/products/catalog/:catalog"), rankPath("/api/products/:id"))).toBeLessThan(
            0,
        );
        expect(comparePathRank(rankPath("/api/products/slug/:slug"), rankPath("/api/products/:id"))).toBeLessThan(0);
        expect(comparePathRank(rankPath("/items/new"), rankPath("/items/:id"))).toBeLessThan(0);
    });
});

describe("matchRoute", () => {
    it("lets static-prefix product routes win even when :id is registered first", () => {
        const routes = [
            { method: "GET", path: "/api/products/:id", handler: ok("by-id") },
            { method: "GET", path: "/api/products/catalog/:catalog", handler: ok("catalog") },
            { method: "GET", path: "/api/products/slug/:slug", handler: ok("slug") },
        ].map(compileRoute);

        expect(matchRoute(routes, "GET", "/api/products/stinkrat")?.path).toBe("/api/products/:id");
        expect(matchRoute(routes, "GET", "/api/products/catalog/gear")?.path).toBe(
            "/api/products/catalog/:catalog",
        );
        expect(matchRoute(routes, "GET", "/api/products/slug/stink-rat")?.path).toBe(
            "/api/products/slug/:slug",
        );
    });

    it("lets a static sibling win over :id regardless of registration order", () => {
        const routes = [
            { method: "GET", path: "/items/:id", handler: ok("param") },
            { method: "GET", path: "/items/new", handler: ok("static") },
        ].map(compileRoute);

        expect(matchRoute(routes, "GET", "/items/new")?.path).toBe("/items/new");
        expect(matchRoute(routes, "GET", "/items/42")?.path).toBe("/items/:id");
    });

    it("preserves Route.contract through compile and match", () => {
        const contract = {
            resource: "waitlist",
            name: "joinWaitlist",
            body: { email: "string.required" },
        };
        const compiled = compileRoute({
            method: "POST",
            path: "/api/waitlist",
            handler: ok("join"),
            contract,
        });

        expect(compiled.contract).toEqual(contract);
        expect(matchRoute([compiled], "POST", "/api/waitlist")?.contract).toEqual(contract);
    });

    it("uses case-sensitive method matching", () => {
        const routes = [
            { method: "GET", path: "/items", handler: ok("upper") },
            { method: "get", path: "/items", handler: ok("lower") },
        ].map(compileRoute);

        expect(matchRoute(routes, "GET", "/items")?.method).toBe("GET");
        expect(matchRoute(routes, "get", "/items")?.method).toBe("get");
        expect(matchRoute(routes, "Get", "/items")).toBeUndefined();
    });

    it("keeps the first exact duplicate registration on a rank tie", () => {
        const routes = [
            { method: "GET", path: "/health", handler: ok("first") },
            { method: "GET", path: "/health", handler: ok("second") },
        ].map(compileRoute);

        expect(matchRoute(routes, "GET", "/health")?.handler({} as never)).toEqual({
            body: { route: "first" },
        });
    });

    it("treats a trailing slash as a different path", () => {
        const routes = [{ method: "GET", path: "/items/:id", handler: ok("param") }].map(compileRoute);

        expect(matchRoute(routes, "GET", "/items/42")?.path).toBe("/items/:id");
        expect(matchRoute(routes, "GET", "/items/42/")).toBeUndefined();
        expect(matchRoute(routes, "GET", "/items/")).toBeUndefined();
    });
});

describe("paramsFromMatch", () => {
    it("decodes percent-encoded parameter values", () => {
        const route = compileRoute({ method: "GET", path: "/items/:id", handler: ok("param") });

        expect(paramsFromMatch(route, "/items/hello%20world")).toEqual({ id: "hello world" });
        expect(paramsFromMatch(route, "/items/%C3%A9")).toEqual({ id: "é" });
    });

    it("throws URIError for a malformed parameter encoding", () => {
        const route = compileRoute({ method: "GET", path: "/items/:id", handler: ok("param") });

        expect(() => paramsFromMatch(route, "/items/%E0%A4")).toThrow(URIError);
        expect(() => paramsFromMatch(route, "/items/%ZZ")).toThrow(URIError);
    });

    it("uses the last captured value when a route repeats a parameter name", () => {
        const route = compileRoute({ method: "GET", path: "/pairs/:id/:id", handler: ok("dupe") });

        expect(paramsFromMatch(route, "/pairs/first/second")).toEqual({ id: "second" });
    });
});

describe("allowedMethods", () => {
    it("lists methods whose patterns match the path, in registration order", () => {
        const routes = [
            { method: "GET", path: "/items/:id", handler: ok("get") },
            { method: "POST", path: "/items", handler: ok("post-collection") },
            { method: "PUT", path: "/items/:id", handler: ok("put") },
            { method: "GET", path: "/items/new", handler: ok("static") },
        ].map(compileRoute);

        expect(allowedMethods(routes, "/items/42")).toEqual(["GET", "PUT"]);
        expect(allowedMethods(routes, "/items/new")).toEqual(["GET", "PUT"]);
        expect(allowedMethods(routes, "/missing")).toEqual([]);
    });
});
