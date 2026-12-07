import { describe, expect, it } from "vitest";
import { seedExamples } from "../data/seed-examples.js";
import { createMemoryStore } from "./memory.js";

describe("example memory store", () => {
  it("seeds once and lists in display order", async () => {
    const store = createMemoryStore();

    await store.examples.seed(seedExamples);
    await store.examples.seed(seedExamples);

    const rows = await store.examples.list();
    expect(rows.map((row) => row.slug)).toEqual([
      "counter",
      "derived-greeting",
      "queue",
      "router"
    ]);
    expect(await store.examples.count()).toBe(4);
  });

  it("reads one example by slug", async () => {
    const store = createMemoryStore();
    await store.examples.seed(seedExamples);

    const row = await store.examples.bySlug("queue");
    expect(row?.title).toBe("A queue that rewrites its rows");
    expect(await store.examples.bySlug("missing")).toBeNull();
  });
});
