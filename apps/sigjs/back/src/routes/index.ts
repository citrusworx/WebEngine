import type { NectarineConfig } from "@citrusworx/nectarine/config";
import type { Route } from "@citrusworx/seltzer";
import type { AppContext } from "../types/context.js";
import { createExampleRoutes } from "./examples.js";
import { healthRoute } from "./health.js";

export function createRoutes(nectarine: NectarineConfig): Route<AppContext>[] {
  return [healthRoute, ...createExampleRoutes(nectarine)];
}
