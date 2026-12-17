import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createApp } from "../dist/app.js";
import { JOURNAL, PRODUCTS, SUPPORTING } from "../../front/src/content/products.mjs";

let server;
let base;

before(async () => {
    const app = createApp();
    const port = await new Promise((resolve) => {
        server = app.listen(0, { host: "127.0.0.1", onListening: resolve });
    });
    base = `http://127.0.0.1:${port}`;
});

after(async () => {
    await new Promise((resolve) => server.close(resolve));
});

test("health reports the service and is not cacheable", async () => {
    const response = await fetch(`${base}/api/health`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "no-store");
    const body = await response.json();
    assert.equal(body.ok, true);
    assert.equal(body.service, "citrusworx");
    assert.equal(body.runtime, "seltzer");
});

test("products projects every register entry with resolved links", async () => {
    const response = await fetch(`${base}/api/products`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "public, max-age=300");

    const body = await response.json();
    assert.equal(body.count, PRODUCTS.length + SUPPORTING.length);
    assert.deepEqual(body.products.map((entry) => entry.id), PRODUCTS.map((entry) => entry.id));

    for (const entry of [...body.products, ...body.supporting]) {
        assert.ok(entry.links.site.startsWith("/"), `${entry.id} site link`);
        for (const key of ["docs", "repo", "npm"]) {
            const link = entry.links[key];
            if (link !== null) {
                assert.ok(link.startsWith("https://"), `${entry.id}.links.${key}`);
            }
        }
    }

    const juice = body.products.find((entry) => entry.id === "juice");
    assert.ok(juice.links.repo.endsWith("/libraries/juice"), juice.links.repo);
});

test("journal serves the entries the build rendered", async () => {
    const manifest = JSON.parse(readFileSync(fileURLToPath(new URL("../../front/dist/journal.json", import.meta.url)), "utf8"));
    const body = await (await fetch(`${base}/api/journal`)).json();

    assert.equal(body.published.length, manifest.entries.length);
    assert.deepEqual(
        body.published.map((entry) => entry.slug),
        manifest.entries.map((entry) => entry.slug)
    );
    for (const entry of body.published) {
        assert.ok(entry.url.startsWith("/journal/"), entry.url);
        assert.match(entry.publishedAt, /^\d{4}-\d{2}-\d{2}$/);
    }
    assert.deepEqual(body.plannedCategories, JOURNAL.plannedCategories);
    assert.equal("requiredFields" in body, false);
});

test("unknown API paths are JSON 404s", async () => {
    const response = await fetch(`${base}/api/unknown`);
    assert.equal(response.status, 404);
    assert.match(response.headers.get("content-type") ?? "", /application\/json/);
});

test("writes to a read-only route are refused", async () => {
    const response = await fetch(`${base}/api/products`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: "injected" })
    });
    assert.ok(response.status >= 400, `status ${response.status}`);
});