/*
  Static serving tests: the behaviour nginx used to provide, now asserted.

  Runs against the compiled server and the real built site.

    yarn workspace @citrusworx/citrusworxapp test
*/

import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createApp } from "../dist/app.js";

const dist = fileURLToPath(new URL("../../front/dist/", import.meta.url));
const assets = readdirSync(`${dist}assets`);
const css = assets.find((name) => name.endsWith(".css"));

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

test("the homepage is served as HTML with the site's headers", async () => {
    const response = await fetch(`${base}/`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /text\/html/);
    assert.equal(response.headers.get("cache-control"), "no-cache");
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
    assert.equal(response.headers.get("x-frame-options"), "DENY");
    assert.match(response.headers.get("content-security-policy") ?? "", /connect-src 'self'/);
});

test("the CSP hash is computed from the page that ships", async () => {
    const html = readFileSync(`${dist}index.html`, "utf8");
    const inline = html.match(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/);
    const expected = createHash("sha256").update(inline[1], "utf8").digest("base64");

    const csp = (await fetch(`${base}/`)).headers.get("content-security-policy") ?? "";
    assert.ok(csp.includes(`'sha256-${expected}'`), csp);
    assert.equal(csp.match(/sha256-/g).length, 1, "one hash, no doubled prefix");
});

test("directory URLs resolve to their index page", async () => {
    const response = await fetch(`${base}/products/`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /text\/html/);
});

test("hashed assets are cached for a year and compressed", async () => {
    const plain = await fetch(`${base}/assets/${css}`);
    assert.equal(plain.status, 200);
    assert.equal(plain.headers.get("cache-control"), "public, max-age=31536000");
    assert.match(plain.headers.get("content-type") ?? "", /text\/css/);
    assert.ok((await plain.arrayBuffer()).byteLength > 1024);

    // fetch decompresses transparently, so assert the encoding header and that
    // the decoded text is the file itself; the wire size is checked in the
    // container against curl.
    const compressed = await fetch(`${base}/assets/${css}`, { headers: { "accept-encoding": "gzip" } });
    assert.equal(compressed.headers.get("content-encoding"), "gzip");
    assert.equal(compressed.headers.get("vary"), "Accept-Encoding");
    assert.equal(await compressed.text(), readFileSync(`${dist}assets/${css}`, "utf8"));
});

test("conditional requests return 304 with no body", async () => {
    const first = await fetch(`${base}/assets/${css}`);
    const etag = first.headers.get("etag");
    assert.ok(etag);

    const second = await fetch(`${base}/assets/${css}`, { headers: { "if-none-match": etag } });
    assert.equal(second.status, 304);
    assert.equal((await second.arrayBuffer()).byteLength, 0);
    assert.equal(second.headers.get("etag"), etag);
});

test("unknown paths return the site's 404 page and are not cached", async () => {
    const response = await fetch(`${base}/does-not-exist`);
    assert.equal(response.status, 404);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.match(response.headers.get("content-type") ?? "", /text\/html/);

    const body = await response.text();
    assert.equal(body, readFileSync(`${dist}404.html`, "utf8"));
});

test("a direct request for the error page is still a 404", async () => {
    const response = await fetch(`${base}/404.html`);
    assert.equal(response.status, 404);
});

test("dotfiles are not served", async () => {
    for (const path of ["/.env", "/.git/config", "/.dockerignore"]) {
        const response = await fetch(`${base}${path}`);
        assert.equal(response.status, 404, path);
    }
});

test("traversal is refused, not normalised", async () => {
    for (const path of ["/%2e%2e/package.json", "/assets/%2e%2e/%2e%2e/package.json", "/..%2fpackage.json"]) {
        const response = await fetch(`${base}${path}`);
        assert.equal(response.status, 404, path);
    }
});

test("HEAD returns headers and no body", async () => {
    const response = await fetch(`${base}/`, { method: "HEAD" });
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /text\/html/);
    assert.equal((await response.arrayBuffer()).byteLength, 0);
});

test("the API and the site share the origin", async () => {
    const response = await fetch(`${base}/api/products`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /application\/json/);
    assert.match(response.headers.get("content-security-policy") ?? "", /default-src 'self'/);
});
test("brotli sidecars are preferred and carry their own ETag", async () => {
    const br = await fetch(`${base}/assets/${css}`, { headers: { "accept-encoding": "br" } });
    assert.equal(br.headers.get("content-encoding"), "br");
    assert.equal(br.headers.get("vary"), "Accept-Encoding");

    // fetch sends `accept-encoding: gzip, deflate` by default, so ask for the
    // identity representation explicitly.
    const identity = await fetch(`${base}/assets/${css}`, { headers: { "accept-encoding": "identity" } });
    assert.equal(identity.headers.get("content-encoding"), null);
    assert.equal(identity.headers.get("vary"), "Accept-Encoding");
    assert.notEqual(br.headers.get("etag"), identity.headers.get("etag"));

    const conditional = await fetch(`${base}/assets/${css}`, {
        headers: { "accept-encoding": "br", "if-none-match": br.headers.get("etag") }
    });
    assert.equal(conditional.status, 304);
});