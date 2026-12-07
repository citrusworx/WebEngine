import { createDemoApp } from "./server.mjs";

const app = createDemoApp();
const server = app.listen(0, { host: "127.0.0.1" });

await new Promise((resolve) => server.once("listening", resolve));
const addr = server.address();
const port = typeof addr === "object" && addr ? addr.port : 0;
const base = `http://127.0.0.1:${port}`;

async function capture(label, req) {
  const res = await fetch(base + req.path, {
    method: req.method,
    headers: req.headers,
    body: req.body,
  });
  const text = await res.text();
  let body;
  try { body = JSON.parse(text); } catch { body = text; }
  const headers = {};
  for (const [k, v] of res.headers.entries()) {
    if (["content-type", "x-seltzer-trace", "allow"].includes(k.toLowerCase())) headers[k] = v;
  }
  return {
    label,
    request: { method: req.method, path: req.path, headers: req.headers ?? {}, body: req.body ? JSON.parse(req.body) : undefined },
    response: { status: res.status, statusText: res.statusText, headers, body },
  };
}

const results = [];
results.push(await capture("success", { method: "GET", path: "/api/greetings/world" }));
results.push(await capture("validation-error", {
  method: "POST",
  path: "/api/greetings",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({}),
}));
results.push(await capture("created", {
  method: "POST",
  path: "/api/greetings",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ name: "Citrus" }),
}));

console.log(JSON.stringify(results, null, 2));
await new Promise((resolve) => server.close(resolve));
