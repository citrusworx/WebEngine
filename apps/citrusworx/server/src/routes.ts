import type { Route } from "@citrusworx/seltzer";
import { getJournal, getProducts } from "./content.js";

/*
  Static content changes at the speed of a commit, not a request, so a short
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
                service: "citrusworx",
                runtime: "seltzer",
                uptimeSeconds: Math.round(process.uptime())
            }
        })
    },
    {
        method: "GET",
        path: "/api/products",
        handler: () => ({
            headers: { "Cache-Control": CONTENT_CACHE },
            body: getProducts()
        })
    },
    {
        method: "GET",
        path: "/api/journal",
        handler: () => ({
            headers: { "Cache-Control": CONTENT_CACHE },
            body: getJournal()
        })
    }
];