import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { KiwiPress } from "@citrusworx/kiwipress";

const kiwi = KiwiPress.connect({ mode: "nectarine" });
await kiwi.native.pages.create({
    title: "About Field Notes",
    slug: "about",
    content: "A small journal for people who like to walk.",
    status: "published"
});
kiwi.store.registerType({ slug: "trails", label: "Trails" });
const trails = kiwi.native.collection("trails");
await trails.create({ title: "River Loop", content: "Follow the river upstream.", status: "published" });
await trails.create({ title: "Ridge Path", content: "Still under review.", status: "draft" });

function escapeHtml(value) {
    return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

async function renderPage() {
    const about = await kiwi.native.pages.getBySlug("about");
    const entries = (await trails.getAll()).filter(({ status }) => status === "published");
    const cards = entries.map(({ title, content }) =>
        "<li><h3>" + escapeHtml(title) + "</h3><p>" + escapeHtml(content) + "</p></li>"
    ).join("");
    const introduction = about?.status === "published"
        ? "<h2>" + escapeHtml(about.title) + "</h2><p>" + escapeHtml(about.content) + "</p>"
        : "";
    return '<!doctype html><html lang="en"><meta charset="utf-8"><title>Field Notes</title>' +
        "<main><h1>Field Notes</h1>" + introduction + "<h2>Trails</h2><ul>" + cards + "</ul></main></html>";
}

const server = createServer(async (request, response) => {
    if (request.method !== "GET" || request.url !== "/") {
        response.writeHead(404).end("Not found");
        return;
    }
    try {
        const html = await renderPage();
        response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(html);
    } catch {
        response.writeHead(500).end("Field Notes could not load.");
    }
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const url = "http://127.0.0.1:" + server.address().port + "/";
if (process.argv.includes("--check")) {
    try {
        const home = await fetch(url);
        assert.equal(home.status, 200);
        const html = await home.text();
        assert.match(html, /About Field Notes/);
        assert.match(html, /River Loop/);
        assert.doesNotMatch(html, /Ridge Path/);
        assert.equal((await fetch(url + "missing")).status, 404);
        console.log("PASS: Public Field Notes page shows published content only.");
    } finally {
        await new Promise((resolve) => server.close(resolve));
    }
} else {
    console.log("Field Notes is running at " + url);
}
