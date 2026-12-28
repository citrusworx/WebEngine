import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Seltzer } from "@citrusworx/seltzer";
import type { ResponseData } from "@citrusworx/seltzer";
import { applySecurityHeaders, inlineScriptCsp } from "./headers.js";
import { decideHost, isApiPath, ROOT_IDS } from "./hosts.js";
import type { RootId } from "./hosts.js";
import { routes } from "./routes.js";
import { createStaticStage } from "./static.js";

const moduleDir = fileURLToPath(new URL(".", import.meta.url));

/** `front/dist`, resolved from `server/src` or `server/dist`. */
export const DEFAULT_SITE_ROOT = process.env.SITE_ROOT ?? join(moduleDir, "..", "..", "front", "dist");

/**
 * One process serving three document roots, security headers and the stack API.
 * There is no reverse proxy and no second server.
 *
 * The Host header selects a root; an unknown Host gets a plain 404 and no site.
 * Each root has its own static stage, so traversal protection is evaluated
 * against the directory that was actually selected.
 *
 * Headers are applied by wrapping responses instead of by a pipeline stage,
 * because returning a response skips every stage between the halt point and the
 * builtin send.
 */
export function createApp(options: { siteRoot?: string } = {}) {
    const siteRoot = options.siteRoot ?? DEFAULT_SITE_ROOT;

    const rootDir = Object.fromEntries(
        ROOT_IDS.map((id) => [id, join(siteRoot, id)])
    ) as Record<RootId, string>;

    // One stage per root: a request only ever resolves paths inside the root the
    // Host selected.
    const stages = Object.fromEntries(
        ROOT_IDS.map((id) => [id, createStaticStage({ root: rootDir[id] })])
    ) as Record<RootId, ReturnType<typeof createStaticStage>>;

    // The inline pre-paint theme script is the same partial in every root, but
    // each root is hashed from its own document rather than assumed equal.
    const csp = Object.fromEntries(
        ROOT_IDS.map((id) => [id, inlineScriptCsp(rootDir[id])])
    ) as Record<RootId, string>;

    const secure = (root: RootId, response: ResponseData): ResponseData =>
        applySecurityHeaders(csp[root], response);

    const app = Seltzer.init({ bodyLimit: 16 * 1024 });

    // Host routing runs before the static stage and before routing. `/api/*`
    // skips it: the health gate may call any host and must still get an answer.
    app.before("route", async (ctx) => {
        const pathname = ctx.path ?? "/";
        if (isApiPath(pathname)) {
            return undefined;
        }

        const decision = decideHost(ctx.headers?.host);
        if (decision.kind === "reject") {
            return secure("web", {
                status: 404,
                headers: {
                    "Content-Type": "text/plain; charset=utf-8",
                    "Cache-Control": "no-store"
                },
                body: "Not Found\n"
            });
        }

        const result = await stages[decision.root](ctx);
        return result === undefined ? undefined : secure(decision.root, result);
    });

    for (const route of routes) {
        app.route({
            ...route,
            handler: async (ctx) => secure("web", await route.handler(ctx))
        });
    }

    return app;
}
