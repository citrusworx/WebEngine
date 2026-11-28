import { randomUUID } from "node:crypto";
import type { NectarineConfig } from "@citrusworx/nectarine/config";
import { response, type ExecuteArgs, type ResponseData, type Route } from "@citrusworx/seltzer";
import { createNectarineRoutes } from "@citrusworx/webengine";
import { MemoryInputError, parseMemoryWrite } from "@citrusworx/miamakes-shared";
import { requireUser } from "../auth/current-user.js";
import type { AppContext } from "../types/context.js";

function newId(): string {
  return `mem_${randomUUID()}`;
}

function badRequest(message: string): ResponseData {
  return response({ status: 400, body: { error: message } });
}

/**
 * Memories hang off a recipe the caller can see. Anyone signed in may add one;
 * only its author may edit or delete it.
 */
export async function executeMemory(args: ExecuteArgs<AppContext>): Promise<unknown> {
  const auth = await requireUser(args.ctx.locals.store, args.ctx);
  if (auth.response) {
    return auth.response;
  }

  const { user } = auth;
  const store = args.ctx.locals.store;

  try {
    switch (args.query) {
      case "listByRecipe": {
        const recipeId = args.params.recipeId?.trim();
        if (!recipeId) {
          return null;
        }
        const recipe = await store.recipes.byIdForUser(user.id, recipeId);
        return recipe ? await store.memories.listByRecipe(recipe.id) : null;
      }

      case "createMemory": {
        const recipeId = args.params.recipeId?.trim();
        if (!recipeId) {
          return null;
        }
        const recipe = await store.recipes.byIdForUser(user.id, recipeId);
        if (!recipe) {
          return null;
        }
        const write = parseMemoryWrite(args.body);
        return await store.memories.create({
          id: newId(),
          recipe_id: recipe.id,
          author_id: user.id,
          author_name: user.display_name,
          body: write.body,
        });
      }

      case "updateMemory": {
        const id = args.params.id?.trim();
        if (!id) {
          return null;
        }
        const write = parseMemoryWrite(args.body);
        return await store.memories.update(id, user.id, write.body);
      }

      case "deleteMemory": {
        const id = args.params.id?.trim();
        if (!id) {
          return null;
        }
        const deleted = await store.memories.remove(id, user.id);
        return deleted ? { ok: true, id } : null;
      }

      default:
        return null;
    }
  } catch (error) {
    if (error instanceof MemoryInputError) {
      return badRequest(error.message);
    }
    throw error;
  }
}

export function createMemoryRoutes(nectarine: NectarineConfig): Route<AppContext>[] {
  return createNectarineRoutes<AppContext>(nectarine, {
    resources: ["memory"],
    execute: executeMemory,
    notFound: () => ({ status: 404, body: { error: "Memory not found" } }),
  });
}
