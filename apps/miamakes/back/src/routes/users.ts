import type { NectarineConfig } from "@citrusworx/nectarine/config";
import type { ExecuteArgs, Route } from "@citrusworx/seltzer";
import { createNectarineRoutes } from "@citrusworx/webengine";
import { publicUserFromRow } from "@citrusworx/miamakes-shared";
import { requireUser } from "../auth/current-user.js";
import type { AppContext } from "../types/context.js";

/** Public profile only: id, display name, joined date. Never the email. */
async function executeUser(args: ExecuteArgs<AppContext>): Promise<unknown> {
  const auth = await requireUser(args.ctx.locals.store, args.ctx);
  if (auth.response) {
    return auth.response;
  }

  if (args.query === "byId") {
    const row = await args.ctx.locals.store.users.byId(args.params.id ?? "");
    if (!row) {
      return null;
    }
    return publicUserFromRow({
      id: row.id,
      display_name: row.display_name,
      created_at: row.created_at,
    });
  }

  return null;
}

export function createUserRoutes(nectarine: NectarineConfig): Route<AppContext>[] {
  return createNectarineRoutes<AppContext>(nectarine, {
    resources: ["user"],
    execute: executeUser,
    notFound: () => ({ status: 404, body: { error: "User not found" } }),
  });
}
