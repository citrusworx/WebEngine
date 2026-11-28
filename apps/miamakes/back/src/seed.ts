import { hashPassword } from "./auth/password.js";
import { SEED_MEMORIES, SEED_RECIPES, SEED_USER } from "./data/seed.js";
import type { Store } from "./store/index.js";

/**
 * Seed the demo account, its recipes, and a few memories when the store is
 * empty. Skipped in production unless SEED_DEMO=1, because the demo password
 * is public.
 */
export async function seedStoreIfEmpty(
  store: Store,
  options: { allowDemo: boolean },
): Promise<boolean> {
  if (!options.allowDemo) {
    return false;
  }

  if ((await store.users.count()) > 0) {
    return false;
  }

  const owner = await store.users.create({
    id: SEED_USER.id,
    email: SEED_USER.email,
    display_name: SEED_USER.display_name,
    password_hash: await hashPassword(SEED_USER.password),
  });

  // Insert oldest first so the first recipe in the fixture reads as newest.
  for (const recipe of [...SEED_RECIPES].reverse()) {
    await store.recipes.create({
      ...recipe,
      owner_id: owner.id,
      ingredients: [...recipe.ingredients],
      steps: [...recipe.steps],
    });
  }

  for (const memory of SEED_MEMORIES) {
    await store.memories.create({
      ...memory,
      author_id: owner.id,
      author_name: owner.display_name,
    });
  }

  return true;
}
