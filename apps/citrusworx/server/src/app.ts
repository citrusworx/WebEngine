import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Seltzer } from "@citrusworx/seltzer";
import type { ResponseData } from "@citrusworx/seltzer";
import { applySecurityHeaders, inlineScriptCsp } from "./headers.js";
import { routes } from "./routes.js";
import { createStaticStage } from "./static.js";

const moduleDir = fileURLToPath(new URL(".", import.meta.url));

/** `front/dist`, resolved from `server/src` or `server/dist`. */
export const DEFAULT_SITE_ROOT = process.env.SITE_ROOT ?? join(moduleDir, "..", "..", "front", "dist");

/**
 * One process serving the whole application: static files, security headers and
 * the content API. There is no reverse proxy and no second server.
 *
 * Headers are applied by wrapping responses instead of by a pipeline stage,
 * because returning a response skips every stage between the halt point and the
 * builtin send.
 */
export function createApp(options: { siteRoot?: string } = {}) {
    const siteRoot = options.siteRoot ?? DEFAULT_SITE_ROOT;
    const csp = inlineScriptCsp(siteRoot);
    const secure = (response: ResponseData): ResponseData => applySecurityHeaders(csp, response);

    const app = Seltzer.init({ bodyLimit: 16 * 1024 });
    const staticStage = createStaticStage({ root: siteRoot });

    app.before("route", async (ctx) => {
        const result = await staticStage(ctx);
        return result === undefined ? undefined : secure(result);
    });

    for (const route of routes) {
        app.route({
            ...route,
            handler: async (ctx) => secure(await route.handler(ctx))
        });
    }

    return app;
}