import type { ResponseData, Route } from "@citrusworx/seltzer";
import type { AppContext } from "../types/context.js";

export const healthRoute: Route<AppContext> = {
  method: "GET",
  path: "/api/health",
  handler: async ({ locals }): Promise<ResponseData> => {
    const count = await locals.store.examples.count();

    return {
      body: {
        ok: true,
        service: "sigjs-site-back",
        runtime: "seltzer",
        nectarine: {
          version: locals.nectarine.version,
          app: locals.nectarine.app,
          transport: locals.nectarine.transportServer,
          vendor: locals.nectarine.getVendor(),
          resources: [...locals.nectarine.resources.keys()]
        },
        store: locals.store.kind,
        examples: count
      }
    };
  }
};
