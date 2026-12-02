import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { KiwiPress } from "@citrusworx/kiwipress";

const requests = [];
let failPages = false;
const server = createServer((request, response) => {
    const url = new URL(request.url, "http://127.0.0.1");
    requests.push({ method: request.method, url });
    response.setHeader("Content-Type", "application/json");

    if (request.method !== "GET") {
        response.writeHead(405).end(JSON.stringify({ message: "Fixture is read-only" }));
        return;
    }

    if (url.pathname === "/wp-json/wp/v2/posts") {
        const page = Number(url.searchParams.get("page") ?? "1");
        response.setHeader("X-WP-TotalPages", "2");
        response.end(JSON.stringify([{
            id: page,
            slug: page === 1 ? "river-loop" : "ridge-path",
            status: page === 1 ? "publish" : "draft",
            title: { raw: page === 1 ? "River Loop" : "Ridge Path" },
            content: { raw: "<!-- wp:paragraph --><p>Trail report.</p>", rendered: "<p>Trail report.</p>" }
        }]));
        return;
    }

    if (url.pathname === "/wp-json/wp/v2/pages" && !failPages) {
        response.end(JSON.stringify([{
            id: 4, slug: "about", status: "publish", title: { rendered: "About" }
        }]));
        return;
    }

    response.writeHead(500).end(JSON.stringify({ message: "Fixture page read failed" }));
});

server.listen(0, "127.0.0.1");
await once(server, "listening");
try {
    const url = "http://127.0.0.1:" + server.address().port;
    const kiwi = KiwiPress.connect({ url });
    const request = { collections: ["posts", "pages"] };
    const preview = await kiwi.sync.preview(request);
    assert.equal(preview.counts.posts, 2);
    assert.equal(preview.counts.pages, 1);
    assert.equal(kiwi.mode, "wordpress");
    assert.equal((await kiwi.native.posts.getAll()).length, 0);

    const result = await kiwi.sync.transfer(request);
    assert.equal(result.counts.posts, 2);
    assert.equal(kiwi.mode, "wordpress");
    const native = kiwi.toNectarine();
    const trail = await native.native.posts.getBySlug("river-loop");
    assert.equal(trail.status, "published");
    assert.equal(trail.meta.contentRendered, "<p>Trail report.</p>");
    assert.match(trail.content, /wp:paragraph/);
    assert.equal((await native.native.posts.getBySlug("ridge-path")).status, "draft");
    assert.equal((await native.native.pages.getBySlug("about")).title, "About");

    await native.native.posts.update(trail.id, { title: "Edited in KiwiPress" });
    await kiwi.sync.transfer(["posts"]);
    assert.equal((await native.native.posts.getById(trail.id)).title, "River Loop");

    failPages = true;
    let saves = 0;
    const failing = KiwiPress.connect({
        url,
        persistence: {
            async load() { return null; },
            async save() { saves++; }
        }
    });
    await assert.rejects(failing.sync.transfer(request), /failed to read WordPress pages/i);
    assert.equal((await failing.native.posts.getAll()).length, 2);
    assert.equal(saves, 0);
    assert.ok(requests.every(({ method }) => method === "GET"));
    assert.ok(requests.some(({ url }) => url.searchParams.get("page") === "2"));
    assert.ok(requests.every(({ url }) => url.searchParams.get("context") === "edit"));
    console.log("PASS: Paged reads, preview, normalization, one-way copy, re-import, and partial failure.");
} finally {
    await new Promise((resolve) => server.close(resolve));
}
