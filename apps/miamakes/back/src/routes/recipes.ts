import { randomUUID } from "node:crypto";
import type { NectarineConfig } from "@citrusworx/nectarine/config";
import { response, type ExecuteArgs, type ResponseData, type Route } from "@citrusworx/seltzer";
import { createNectarineRoutes } from "@citrusworx/webengine";
import { parseRecipeWrite, RecipeInputError, slugify } from "@citrusworx/miamakes-shared";
import { requireUser } from "../auth/current-user.js";
import { ConflictError, type Store } from "../store/index.js";
import type { AppContext } from "../types/context.js";

function newId(): string {
  return `rec_${randomUUID()}`;
}

function badRequest(message: string): ResponseData {
  return response({ status: 400, body: { error: message } });
}

function conflict(field: string): ResponseData {
  return response({ status: 409, body: { error: `${field} is already taken` } });
}

function forbidden(): ResponseData {
  return response({ status: 403, body: { error: "Only the owner can change this recipe" } });
}

async function uniqueSlug(
  store: Store,
  base: string,
  exceptId?: string,
): Promise<string> {
  const root = slugify(base);
  let candidate = root;
  let suffix = 2;

  while (true) {
    const existing = await store.recipes.bySlugAny(candidate);
    if (!existing || existing.id === exceptId) {
      return candidate;
    }
    const tail = `-${suffix}`;
    candidate = `${root.slice(0, 80 - tail.length)}${tail}`;
    suffix += 1;
    if (suffix > 50) {
      throw new RecipeInputError("Could not find an open slug for that name");
    }
  }
}

/**
 * Host execute for recipe CRUD.
 *
 * Named SQL lives in recipeQueries.yml. This function authenticates, validates
 * the body, generates ids, keeps slugs unique, and scopes reads to the shared
 * shelf plus the caller's private drafts. Schema jsonb columns stamp the casts,
 * and the Postgres adapter encodes those binds.
 */
export async function executeRecipe(args: ExecuteArgs<AppContext>): Promise<unknown> {
  const auth = await requireUser(args.ctx.locals.store, args.ctx);
  if (auth.response) {
    return auth.response;
  }

  const { user } = auth;
  const store = args.ctx.locals.store;

  try {
    switch (args.query) {
      case "listRecipes":
        return await store.recipes.listForUser(user.id);

      case "listByCategory": {
        const category = args.params.category?.trim().toLowerCase() ?? "";
        if (!category) {
          return [];
        }
        return await store.recipes.listByCategoryForUser(user.id, category);
      }

      case "byId":
        return await store.recipes.byIdForUser(user.id, args.params.id ?? "");

      case "bySlug":
        return await store.recipes.bySlugForUser(user.id, args.params.slug ?? "");

      case "createRecipe": {
        const write = parseRecipeWrite(args.body);
        write.slug = await uniqueSlug(store, write.slug);
        return await store.recipes.create({
          id: newId(),
          owner_id: user.id,
          ...write,
        });
      }

      case "updateRecipe": {
        const id = args.params.id?.trim();
        if (!id) {
          return null;
        }

        const current = await store.recipes.byIdForUser(user.id, id);
        if (!current) {
          return null;
        }
        if (current.owner_id !== user.id) {
          return forbidden();
        }

        const write = parseRecipeWrite(args.body, {
          photo_url: current.photo_url,
          slug: current.slug,
          category: current.category,
          before_you_begin: current.before_you_begin,
          visibility: current.visibility,
        });
        write.slug = await uniqueSlug(store, write.slug, current.id);

        return await store.recipes.update(current.id, user.id, write);
      }

      case "deleteRecipe": {
        const id = args.params.id?.trim();
        if (!id) {
          return null;
        }

        const current = await store.recipes.byIdForUser(user.id, id);
        if (!current) {
          return null;
        }
        if (current.owner_id !== user.id) {
          return forbidden();
        }

        const deleted = await store.recipes.remove(current.id, user.id);
        return deleted ? { ok: true, id: current.id } : null;
      }

      default:
        return null;
    }
  } catch (error) {
    if (error instanceof RecipeInputError) {
      return badRequest(error.message);
    }
    if (error instanceof ConflictError) {
      return conflict(error.field);
    }
    throw error;
  }
}

export function createRecipeRoutes(nectarine: NectarineConfig): Route<AppContext>[] {
  return createNectarineRoutes<AppContext>(nectarine, {
    resources: ["recipe"],
    execute: executeRecipe,
    notFound: () => ({ status: 404, body: { error: "Recipe not found" } }),
  });
}
