import { beforeEach, describe, expect, it } from "vitest";
import { ConflictError } from "./errors.js";
import { createMemoryStore } from "./memory.js";
import type { StoreHandle } from "./types.js";

const mia = {
  id: "usr_mia",
  email: "mia@example.com",
  display_name: "Mia",
  password_hash: "scrypt$...",
};

const drew = {
  id: "usr_drew",
  email: "drew@example.com",
  display_name: "Drew",
  password_hash: "scrypt$...",
};

const write = {
  slug: "peach-cobbler",
  name: "Peach Cobbler",
  author: "Mia",
  description: "",
  nutrition: "",
  prep_minutes: 20,
  cook_minutes: 45,
  ingredients: ["peaches"],
  steps: ["Bake"],
  photo_url: null,
  category: "entrees",
  before_you_begin: "",
  visibility: "shared" as const,
};

let store: StoreHandle;

beforeEach(async () => {
  store = createMemoryStore();
  await store.users.create(mia);
  await store.users.create(drew);
});

describe("memory store accounts", () => {
  it("rejects a duplicate email", async () => {
    await expect(
      store.users.create({ ...mia, id: "usr_other" }),
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("treats an expired session as signed out", async () => {
    await store.sessions.create({
      id: "ses_old",
      token_hash: "hash",
      user_id: mia.id,
      expires_at: new Date(Date.now() - 1000).toISOString(),
    });

    await expect(store.sessions.liveByTokenHash("hash")).resolves.toBeNull();
  });
});

describe("memory store recipe visibility", () => {
  it("shows shared recipes to other people and hides private ones", async () => {
    const shared = await store.recipes.create({ id: "rec_shared", owner_id: mia.id, ...write });
    const secret = await store.recipes.create({
      id: "rec_secret",
      owner_id: mia.id,
      ...write,
      slug: "secret-pie",
      name: "Secret Pie",
      visibility: "private",
    });

    const drewList = await store.recipes.listForUser(drew.id);
    expect(drewList.map((recipe) => recipe.id)).toEqual([shared.id]);

    await expect(store.recipes.byIdForUser(drew.id, secret.id)).resolves.toBeNull();
    await expect(store.recipes.byIdForUser(mia.id, secret.id)).resolves.toMatchObject({
      id: secret.id,
    });
  });

  it("lets only the owner edit or delete", async () => {
    const shared = await store.recipes.create({ id: "rec_shared", owner_id: mia.id, ...write });

    await expect(
      store.recipes.update(shared.id, drew.id, { ...write, name: "Hijacked" }),
    ).resolves.toBeNull();
    await expect(store.recipes.remove(shared.id, drew.id)).resolves.toBe(false);
    await expect(
      store.recipes.update(shared.id, mia.id, { ...write, name: "Peach Cobbler" }),
    ).resolves.toMatchObject({ name: "Peach Cobbler" });
  });

  it("keeps slugs globally unique", async () => {
    await store.recipes.create({ id: "rec_one", owner_id: mia.id, ...write });
    await expect(
      store.recipes.create({ id: "rec_two", owner_id: drew.id, ...write }),
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("drops memories with their recipe", async () => {
    const recipe = await store.recipes.create({ id: "rec_shared", owner_id: mia.id, ...write });
    await store.memories.create({
      id: "mem_1",
      recipe_id: recipe.id,
      author_id: mia.id,
      author_name: "Mia",
      body: "A memory.",
    });

    await store.recipes.remove(recipe.id, mia.id);
    await expect(store.memories.listByRecipe(recipe.id)).resolves.toEqual([]);
  });
});

describe("memory store memories", () => {
  it("lets only the author change a memory", async () => {
    const recipe = await store.recipes.create({ id: "rec_shared", owner_id: mia.id, ...write });
    const memory = await store.memories.create({
      id: "mem_1",
      recipe_id: recipe.id,
      author_id: mia.id,
      author_name: "Mia",
      body: "Grandma doubled the cinnamon.",
    });

    await expect(store.memories.update(memory.id, drew.id, "Not mine.")).resolves.toBeNull();
    await expect(store.memories.remove(memory.id, drew.id)).resolves.toBe(false);
    await expect(store.memories.update(memory.id, mia.id, "Still mine.")).resolves.toMatchObject({
      body: "Still mine.",
    });
  });
});
