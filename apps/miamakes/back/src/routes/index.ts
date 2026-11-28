import type { NectarineConfig } from "@citrusworx/nectarine/config";
import type { Route } from "@citrusworx/seltzer";
import type { AppContext } from "../types/context.js";
import { authRoutes } from "./auth.js";
import { healthRoute } from "./health.js";
import { createMemoryRoutes } from "./memories.js";
import { createRecipeRoutes } from "./recipes.js";
import { createUserRoutes } from "./users.js";

export function createRoutes(nectarine: NectarineConfig): Route<AppContext>[] {
  return [
    healthRoute,
    ...authRoutes,
    ...createRecipeRoutes(nectarine),
    ...createMemoryRoutes(nectarine),
    ...createUserRoutes(nectarine),
  ];
}
