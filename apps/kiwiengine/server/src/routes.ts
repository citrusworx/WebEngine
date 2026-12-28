import type { Route } from "@citrusworx/seltzer";
import { getStack } from "./content.js";

/*
  The register changes at the speed of a commit, not a request, so a short
  shared cache is safe. `no-store` on health: it reports uptime, and a cached
  health check is a lie.
*/
const CONTENT_CACHE = "public, max-age=300";

export const routes: Route[] = [
    {
        method: "GET",
        path: "/api/health",
        handler: () => ({
            headers: { "Cache-Control": "no-store" },
            body: {
                ok: true,
                service: "kiwiengine",
                runtime: "seltzer",
                uptimeSeconds: Math.round(process.uptime())
            }
        })
    },
    {
        method: "GET",
        path: "/api/stack",
        handler: () => ({
            headers: { "Cache-Control": CONTENT_CACHE },
            body: getStack()
        })
    }
];
