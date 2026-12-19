import type { Memory, Recipe, RecipeWrite } from "@citrusworx/miamakes-shared";
import { ConflictError } from "./errors.js";
import type {
  NewMemory,
  NewRecipe,
  NewSession,
  NewUser,
  RecipeSlug,
  SessionRow,
  StoreHandle,
  UserRow,
} from "./types.js";

function cloneRecipe(recipe: Recipe): Recipe {
  return { ...recipe, ingredients: [...recipe.ingredients], steps: [...recipe.steps] };
}

function cloneMemory(memory: Memory): Memory {
  return { ...memory };
}

function newestFirst(left: Recipe, right: Recipe): number {
  const byCreated = right.created_at.localeCompare(left.created_at);
  return byCreated !== 0 ? byCreated : left.name.localeCompare(right.name);
}

/**
 * In-process store for local development and route tests. Same contract as the
 * Postgres store. Nothing here survives a restart, and the demo seed lives in
 * the caller.
 */
export function createMemoryStore(): StoreHandle {
  const users = new Map<string, UserRow>();
  const userIdByEmail = new Map<string, string>();
  const sessions = new Map<string, SessionRow>();
  const recipes = new Map<string, Recipe>();
  const memories = new Map<string, Memory>();

  const now = () => new Date().toISOString();

  function visibleTo(recipe: Recipe, userId: string): boolean {
    return recipe.owner_id === userId || recipe.visibility === "shared";
  }

  return {
    kind: "memory",

    async connect() {
      return undefined;
    },

    async migrate() {
      return { applied: [], skipped: [] };
    },

    async close() {
      return undefined;
    },

    users: {
      async create(input: NewUser) {
        if (userIdByEmail.has(input.email)) {
          throw new ConflictError("email");
        }
        const stamp = now();
        const row: UserRow = {
          id: input.id,
          email: input.email,
          display_name: input.display_name,
          password_hash: input.password_hash,
          created_at: stamp,
          updated_at: stamp,
        };
        users.set(row.id, row);
        userIdByEmail.set(row.email, row.id);
        return { ...row };
      },

      async byEmail(email: string) {
        const id = userIdByEmail.get(email);
        const row = id ? users.get(id) : undefined;
        return row ? { ...row } : null;
      },

      async byId(id: string) {
        const row = users.get(id);
        return row ? { ...row } : null;
      },

      async count() {
        return users.size;
      },
    },

    sessions: {
      async create(input: NewSession) {
        if (sessions.has(input.token_hash)) {
          throw new ConflictError("token");
        }
        const row: SessionRow = {
          id: input.id,
          token_hash: input.token_hash,
          user_id: input.user_id,
          expires_at: input.expires_at,
          created_at: now(),
        };
        sessions.set(row.token_hash, row);
        return { ...row };
      },

      async liveByTokenHash(tokenHash: string) {
        const row = sessions.get(tokenHash);
        if (!row) {
          return null;
        }
        const expires = row.expires_at instanceof Date ? row.expires_at : new Date(String(row.expires_at));
        if (!Number.isFinite(expires.getTime()) || expires.getTime() <= Date.now()) {
          sessions.delete(tokenHash);
          return null;
        }
        return { ...row };
      },

      async remove(tokenHash: string) {
        sessions.delete(tokenHash);
      },

      async removeExpired() {
        let removed = 0;
        for (const [hash, row] of sessions) {
          const expires = row.expires_at instanceof Date ? row.expires_at : new Date(String(row.expires_at));
          if (!Number.isFinite(expires.getTime()) || expires.getTime() <= Date.now()) {
            sessions.delete(hash);
            removed += 1;
          }
        }
        return removed;
      },
    },

    recipes: {
      async listForUser(userId: string) {
        return [...recipes.values()]
          .filter((recipe) => visibleTo(recipe, userId))
          .sort(newestFirst)
          .map(cloneRecipe);
      },

      async listByCategoryForUser(userId: string, category: string) {
        return [...recipes.values()]
          .filter((recipe) => recipe.category === category && visibleTo(recipe, userId))
          .sort(newestFirst)
          .map(cloneRecipe);
      },

      async byIdForUser(userId: string, id: string) {
        const recipe = recipes.get(id);
        return recipe && visibleTo(recipe, userId) ? cloneRecipe(recipe) : null;
      },

      async bySlugForUser(userId: string, slug: string) {
        for (const recipe of recipes.values()) {
          if (recipe.slug === slug && visibleTo(recipe, userId)) {
            return cloneRecipe(recipe);
          }
        }
        return null;
      },

      async bySlugAny(slug: string): Promise<RecipeSlug | null> {
        for (const recipe of recipes.values()) {
          if (recipe.slug === slug) {
            return { id: recipe.id, slug: recipe.slug };
          }
        }
        return null;
      },

      async create(input: NewRecipe) {
        for (const recipe of recipes.values()) {
          if (recipe.slug === input.slug) {
            throw new ConflictError("slug");
          }
        }
        const stamp = now();
        const recipe: Recipe = {
          id: input.id,
          slug: input.slug,
          name: input.name,
          author: input.author,
          description: input.description,
          nutrition: input.nutrition,
          prep_minutes: input.prep_minutes,
          cook_minutes: input.cook_minutes,
          ingredients: [...input.ingredients],
          steps: [...input.steps],
          photo_url: input.photo_url,
          owner_id: input.owner_id,
          category: input.category,
          before_you_begin: input.before_you_begin,
          visibility: input.visibility,
          created_at: stamp,
          updated_at: stamp,
        };
        recipes.set(recipe.id, recipe);
        return cloneRecipe(recipe);
      },

      async update(id: string, ownerId: string, input: RecipeWrite) {
        const current = recipes.get(id);
        if (!current || current.owner_id !== ownerId) {
          return null;
        }
        for (const recipe of recipes.values()) {
          if (recipe.id !== id && recipe.slug === input.slug) {
            throw new ConflictError("slug");
          }
        }
        const next: Recipe = {
          ...current,
          slug: input.slug,
          name: input.name,
          author: input.author,
          description: input.description,
          nutrition: input.nutrition,
          prep_minutes: input.prep_minutes,
          cook_minutes: input.cook_minutes,
          ingredients: [...input.ingredients],
          steps: [...input.steps],
          photo_url: input.photo_url,
          category: input.category,
          before_you_begin: input.before_you_begin,
          visibility: input.visibility,
          updated_at: now(),
        };
        recipes.set(id, next);
        return cloneRecipe(next);
      },

      async remove(id: string, ownerId: string) {
        const current = recipes.get(id);
        if (!current || current.owner_id !== ownerId) {
          return false;
        }
        recipes.delete(id);
        for (const [memoryId, memory] of memories) {
          if (memory.recipe_id === id) {
            memories.delete(memoryId);
          }
        }
        return true;
      },

      async count() {
        return recipes.size;
      },
    },

    memories: {
      async listByRecipe(recipeId: string) {
        return [...memories.values()]
          .filter((memory) => memory.recipe_id === recipeId)
          .sort((left, right) => right.created_at.localeCompare(left.created_at))
          .map(cloneMemory);
      },

      async create(input: NewMemory) {
        const stamp = now();
        const memory: Memory = {
          id: input.id,
          recipe_id: input.recipe_id,
          author_id: input.author_id,
          author_name: input.author_name,
          body: input.body,
          created_at: stamp,
          updated_at: stamp,
        };
        memories.set(memory.id, memory);
        return cloneMemory(memory);
      },

      async update(id: string, authorId: string, body: string) {
        const current = memories.get(id);
        if (!current || current.author_id !== authorId) {
          return null;
        }
        const next: Memory = { ...current, body, updated_at: now() };
        memories.set(id, next);
        return cloneMemory(next);
      },

      async remove(id: string, authorId: string) {
        const current = memories.get(id);
        if (!current || current.author_id !== authorId) {
          return false;
        }
        memories.delete(id);
        return true;
      },
    },
  };
}
