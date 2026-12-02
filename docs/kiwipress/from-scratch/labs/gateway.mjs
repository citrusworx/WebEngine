import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { Seltzer } from "@citrusworx/seltzer";
import { KiwiPress, registerKiwiPressGateway } from "@citrusworx/kiwipress";

const kiwi = KiwiPress.connect({ mode: "nectarine" });
await kiwi.ready();
const app = Seltzer.init();
const token = randomUUID();
registerKiwiPressGateway(app, kiwi, { token, allowLoopbackWithoutToken: false });

const server = app.listen(0, { host: "127.0.0.1" });
await once(server, "listening");
const base = "http://127.0.0.1:" + server.address().port + "/__kiwipress";
const headers = {
    Authorization: "Bearer " + token,
    "Content-Type": "application/json"
};

try {
    assert.equal((await fetch(base + "/health")).status, 200);
    assert.equal((await fetch(base + "/cms")).status, 401);
    assert.equal((await (await fetch(base + "/cms", { headers })).json()).mode, "nectarine");
    const type = await fetch(base + "/types", {
        method: "POST", headers, body: JSON.stringify({ slug: "trails", label: "Trails" })
    });
    assert.equal(type.status, 201);
    const path = base + "/content/trails";
    const created = await fetch(path, {
        method: "POST", headers, body: JSON.stringify({ title: "River Loop", status: "draft" })
    });
    assert.equal(created.status, 200);
    const draft = await created.json();
    assert.equal(draft.status, "draft");
    const itemUrl = path + "?" + new URLSearchParams({ id: draft.id });
    const updated = await fetch(itemUrl, {
        method: "PATCH", headers, body: JSON.stringify({ status: "published" })
    });
    assert.equal(updated.status, 200);
    const list = await (await fetch(path, { headers })).json();
    assert.equal(list[0].status, "published");
    const removed = await fetch(itemUrl, { method: "DELETE", headers });
    assert.equal(removed.status, 200);
    assert.equal((await removed.json()).deleted, true);
    console.log("PASS: Public health, guarded CMS, native type creation, and content CRUD.");
} finally {
    await new Promise((resolve) => server.close(resolve));
}
