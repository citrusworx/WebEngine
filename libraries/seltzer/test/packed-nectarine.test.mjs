// Run via packed-nectarine.sh: imports here must resolve from installed tarballs.
import assert from "node:assert/strict";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { loadNectarineConfig } from "@citrusworx/nectarine";
import { Seltzer } from "@citrusworx/seltzer";
import { createNectarineReadRoutes, createNectarineWriteRoutes } from "@citrusworx/webengine";

test("packed Seltzer serves WebEngine's Nectarine-generated reads and writes", async (t) => {
    const lockfile = JSON.parse(readFileSync(new URL("./package-lock.json", import.meta.url), "utf8"));
    for (const name of ["seltzer", "nectarine", "types", "webengine"]) {
        const entry = lockfile.packages[`node_modules/@citrusworx/${name}`];
        assert.match(entry?.resolved ?? "", /^file:.*\.tgz$/);
    }
    const requireFromWebEngine = createRequire(import.meta.resolve("@citrusworx/webengine"));
    assert.equal(
        requireFromWebEngine.resolve("@citrusworx/seltzer"),
        fileURLToPath(import.meta.resolve("@citrusworx/seltzer")),
    );

    const config = loadNectarineConfig(
        fileURLToPath(new URL("./nectarine-project/nectarine.config.yaml", import.meta.url)),
    );
    const course = { id: "c 1", slug: "fuzz", title: "Fuzz", line: "gear", status: "published" };
    const changed = { slug: "fuzz", title: "Fuzz", line: "gear", status: "draft" };
    const writeResult = { ok: true, rowCount: 1 };
    const readsAndWrites = [
        ["GET", "/api/courses", undefined, 200, [course],
            ["SELECT * FROM courses WHERE status = 'published' ORDER BY title", []],
            { rows: [course] }],
        ["GET", "/api/courses/c%201", undefined, 200, course,
            ["SELECT * FROM courses WHERE id = $1", [course.id]],
            { rows: [course] }],
        ["GET", "/api/courses/missing", undefined, 404, { error: "Not found" },
            ["SELECT * FROM courses WHERE id = $1", ["missing"]],
            { rows: [] }],
        ["POST", "/api/courses", { id: course.id }, 400, { error: "Missing required field: title" }],
        ["POST", "/api/courses", course, 200, course,
            ["INSERT INTO courses (id, slug, title, line, status) VALUES ($1, $2, $3, $4, $5) RETURNING id, slug, title, line, status",
                [course.id, course.slug, course.title, course.line, course.status]],
            { rows: [course] }],
        ["PUT", "/api/courses/c%201", changed, 200, writeResult,
            ["UPDATE courses SET slug = $1, title = $2, line = $3, status = $4 WHERE id = $5",
                [changed.slug, changed.title, changed.line, changed.status, course.id]],
            { rowCount: 1 }],
        ["PATCH", "/api/orders/ord-1/status", { status: "paid" }, 200, writeResult,
            ["UPDATE orders SET status = $1 WHERE id = $2", ["paid", "ord-1"]],
            { rowCount: 1 }],
        ["DELETE", "/api/courses/c%201", undefined, 200, writeResult,
            ["DELETE FROM courses WHERE id = $1", [course.id]],
            { rowCount: 1 }],
    ];

    const calls = [];
    let queryResult;
    const options = {
        resources: ["course", "order"],
        async query(sql, params) {
            calls.push([sql, params]);
            return queryResult;
        },
    };
    const app = Seltzer.init();
    for (const route of [
        ...createNectarineReadRoutes(config, options),
        ...createNectarineWriteRoutes(config, options),
    ]) app.route(route);

    const server = app.listen(0);
    t.after(() => new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
    }));
    await once(server, "listening");
    const base = `http://127.0.0.1:${server.address().port}`;

    for (const [method, path, input, status, body, expectedCall, result] of readsAndWrites) {
        await t.test(`${method} ${path} → ${status}`, async () => {
            calls.length = 0;
            queryResult = result;
            const response = await fetch(base + path, {
                method,
                signal: AbortSignal.timeout(5000),
                ...(input === undefined ? {} : {
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify(input),
                }),
            });
            const payload = await response.json();
            assert.equal(response.status, status, JSON.stringify(payload));
            assert.deepEqual(payload, body);
            assert.deepEqual(calls, expectedCall ? [expectedCall] : []);
        });
    }
});
