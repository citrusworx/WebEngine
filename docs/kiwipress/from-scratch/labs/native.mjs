import assert from "node:assert/strict";
import { copyFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { KiwiPress, createFilePersistence } from "@citrusworx/kiwipress";

const directory = await mkdtemp(join(tmpdir(), "kiwipress-course-"));
const snapshot = join(directory, "field-notes.json");
const backup = join(directory, "backup.json");

try {
    const kiwi = KiwiPress.connect({
        mode: "nectarine",
        persistence: createFilePersistence(snapshot)
    });
    await kiwi.ready();
    await kiwi.native.pages.create({ title: "About", status: "published" });
    kiwi.store.registerType({ slug: "trails", label: "Trails" });
    const trails = kiwi.native.collection("trails");
    const river = await trails.create({ title: "River Loop", status: "draft" });
    await trails.update(river.id, { status: "published", content: "Follow the river upstream." });
    await trails.create({ title: "Ridge Path", status: "draft" });

    const reopened = KiwiPress.connect({
        mode: "nectarine",
        persistence: createFilePersistence(snapshot)
    });
    await reopened.ready();
    assert.equal((await reopened.native.pages.getBySlug("about")).status, "published");
    const savedTrails = await reopened.native.collection("trails").getAll();
    assert.deepEqual(savedTrails.filter((trail) => trail.status === "published").map((trail) => trail.slug), ["river-loop"]);
    assert.equal(savedTrails.find((trail) => trail.slug === "ridge-path").status, "draft");

    await copyFile(snapshot, backup);
    const restored = KiwiPress.connect({
        mode: "nectarine",
        persistence: createFilePersistence(backup)
    });
    await restored.ready();
    assert.equal(restored.store.listTypes()[0].slug, "trails");
    assert.equal((await restored.native.collection("trails").getAll()).length, 2);

    let failSave = true;
    let savedDocument;
    const simulated = KiwiPress.connect({
        mode: "nectarine",
        persistence: {
            async load() { return null; },
            async save(document) {
                if (failSave) throw new Error("Simulated write failure");
                savedDocument = document;
            }
        }
    });
    await assert.rejects(simulated.native.posts.create({ title: "Retry example" }), /Simulated write failure/);
    assert.equal((await simulated.native.posts.getAll()).length, 1);
    assert.equal(savedDocument, undefined);
    failSave = false;
    await simulated.persist();
    assert.equal(savedDocument.collections.posts[0].slug, "retry-example");
    console.log("PASS: Native editing, published filter, file reload, backup restore, and save retry.");
} finally {
    await rm(directory, { recursive: true, force: true });
}
