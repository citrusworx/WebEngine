import path from "node:path";
import { describe, expect, it } from "vitest";
import { listApiOperations, loadApiOperations } from "./api.js";
import { loadNectarineConfig } from "./loadConfig.js";
import type { ApiOperation } from "./api.js";

const fixtureConfig = path.resolve(
    import.meta.dirname,
    "__fixtures__/nectarine.config.yaml",
);


const userApiPath = path.resolve(import.meta.dirname, "../../models/user/userAPI.yml");

function op(
    partial: Omit<ApiOperation, "query" | "body"> & Pick<ApiOperation, "query" | "body">,
): ApiOperation {
    return partial;
}

describe("listApiOperations", () => {
    it("flattens LoadedResource.api from nectarine.config.yaml", () => {
        const config = loadNectarineConfig(fixtureConfig, {
            env: {},
            loadResources: true,
        });
        const product = config.getResource("product");

        expect(listApiOperations("product", product.api)).toEqual([
            op({
                resource: "product",
                crud: "read",
                name: "allProducts",
                method: "GET",
                path: "/api/products",
                query: "allProducts",
            }),
        ]);
    });

    it("preserves get vs read and ignores sibling resources in userAPI.yml", () => {
        const users = loadApiOperations("user", userApiPath);
        const posts = loadApiOperations("post", userApiPath);

        expect(users[0]).toMatchObject({
            resource: "user",
            crud: "get",
            name: "allUsers",
            method: "GET",
            path: "/users",
        });
        expect(users.some((entry) => entry.crud === "create" && entry.method === "POST")).toBe(true);
        expect(posts).toEqual([
            op({
                resource: "post",
                crud: "get",
                name: "allPosts",
                method: "GET",
                path: "/posts",
            }),
        ]);
    });

    it("accepts an already-unwrapped resource block and path as an endpoint alias", () => {
        const operations = listApiOperations("product", {
            read: {
                productById: {
                    api: {
                        method: "get",
                        path: "/api/products/:id",
                        query: "productById",
                    },
                },
            },
        });

        expect(operations).toEqual([
            op({
                resource: "product",
                crud: "read",
                name: "productById",
                method: "GET",
                path: "/api/products/:id",
                query: "productById",
            }),
        ]);
    });

    it("skips unknown methods and missing resource keys", () => {
        expect(listApiOperations("missing", { product: { read: {} } })).toEqual([]);
        expect(
            listApiOperations("product", {
                product: {
                    read: {
                        broken: {
                            api: { method: "OPTIONS", endpoint: "/api/products" },
                        },
                        ok: {
                            api: { method: "GET", endpoint: "/api/products" },
                        },
                    },
                },
            }),
        ).toEqual([
            op({
                resource: "product",
                crud: "read",
                name: "ok",
                method: "GET",
                path: "/api/products",
            }),
        ]);
    });
});
