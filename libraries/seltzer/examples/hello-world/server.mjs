import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { Seltzer } from "@citrusworx/seltzer";

/**
 * Golden path for a fresh consumer: only the published package entrypoint and
 * Node built-ins. No monorepo paths, no bundler, no database.
 * `createApp` is exported so a smoke check can mount it on an ephemeral port.
 */
export function createApp() {
    const app = Seltzer.init();

    app.route({
        method: "GET",
        path: "/",
        handler: () => ({ body: [{ message: "Hello World!" }] }),
    });

    app.route({
        method: "GET",
        path: "/health",
        handler: () => ({ body: { ok: true } }),
    });

    return app;
}

const isDirectRun =
    process.argv[1] !== undefined &&
    fileURLToPath(import.meta.url) === resolve(process.argv[1]);

if (isDirectRun) {
    const port = Number(process.env.PORT ?? 3000);
    createApp().listen(port, {
        onListening: (boundPort) =>
            console.log(`Seltzer listening on http://127.0.0.1:${boundPort}`),
    });
}
