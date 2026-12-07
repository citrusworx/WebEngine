import { Seltzer } from "../../../libraries/seltzer/dist/index.js";

function trace(name) {
  return (ctx) => {
    // ctx.locals is the same object by default across requests unless the
    // host provides a fresh one. Reset on the first hook to keep each capture
    // isolated while still demonstrating per-request pipeline order.
    if (name === "before:context") {
      ctx.locals.trace = [];
    }
    const list = Array.isArray(ctx.locals.trace) ? ctx.locals.trace : [];
    list.push(name);
    ctx.locals.trace = list;
  };
}

export function createDemoApp() {
  const app = Seltzer.init({ logger: () => {} });

  // Instrument named pipeline order. Each hook is inserted before the
  // builtin stage of the same name, so it runs at that stage boundary.
  app.before("context", trace("before:context"));
  app.before("route", trace("before:route"));
  app.before("validate", trace("before:validate"));
  app.before("handle", trace("before:handle"));
  app.before("response", (ctx) => {
    trace("before:response")(ctx);
  });
  app.before("send", (ctx) => {
    trace("before:send")(ctx);
    if (ctx.response && typeof ctx.response === "object") {
      const headers = { ...(ctx.response.headers ?? {}) };
      headers["x-seltzer-trace"] = ctx.locals.trace.join(" > ");
      ctx.response = { ...ctx.response, headers };
    }
  });

  app.route({
    method: "GET",
    path: "/api/greetings/:name",
    contract: { resource: "greetings", name: "getGreeting" },
    handler: (ctx) => ({
      body: {
        ok: true,
        greeting: `Hello, ${ctx.params.name}!`,
        name: ctx.params.name,
        trace: ctx.locals.trace,
      },
    }),
  });

  app.route({
    method: "POST",
    path: "/api/greetings",
    contract: {
      resource: "greetings",
      name: "createGreeting",
      body: { name: "string.required" },
    },
    handler: (ctx) => ({
      status: 201,
      body: {
        ok: true,
        greeting: `Hello, ${ctx.body.name}!`,
        name: ctx.body.name,
        trace: ctx.locals.trace,
      },
    }),
  });

  return app;
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, "/")}` || process.argv[1]?.endsWith("server.mjs")) {
  const app = createDemoApp();
  app.listen(3131, {
    host: "127.0.0.1",
    onListening: (port) => {
      console.log(`Seltzer demo listening on http://127.0.0.1:${port}`);
      console.log("Try: curl http://127.0.0.1:" + port + "/api/greetings/world");
    },
  });
}
