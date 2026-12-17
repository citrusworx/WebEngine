---
title: The Seltzer request lifecycle
publishedAt: 2026-12-16
category: Architecture notes
summary: Eight stages, one response, and a single constraint that explains the rest: handlers return data, and the runtime writes the socket.
---

Every HTTP framework has a lifecycle, and most hide it. Seltzer's is short enough
to hold in your head, which matters more than it sounds: when a response comes
out wrong, you need to know which stage produced it without reading the runtime.

## Eight stages, in order

A request moves through a fixed pipeline. Each stage receives the same context
object, may mutate it, and may return a response.

| Stage | What it does |
| --- | --- |
| `parse` | Reads the body. Invalid JSON is a 400; a body over the limit is a 413 and is not read further. GET and HEAD skip it. A non-JSON content type arrives as a UTF-8 string. |
| `context` | Normalises method, path, query and headers onto the context. Header names are lowercased. |
| `route` | Matches method and path. An unknown path is a 404; a known path with the wrong method is a 405 carrying `Allow`. |
| `validate` | Enforces the `.required` keys in a route contract. Presence only. |
| `idempotency` | Reserves a key when the route asks for one. |
| `handle` | Calls your handler with the raw response guarded. |
| `response` | Rejects anything that is not a response object with a 500. |
| `send` | Writes the status, headers and body. This is the only stage that touches the socket. |

The order is the contract. A hook inserted before `route` sees a request that has
not been matched yet; one inserted before `validate` sees a matched route.

## The one constraint that explains the rest

Handlers cannot write to the socket. `ctx.res` exists, but its write methods are
proxied to throw:

```
Seltzer handlers and hooks must return ResponseData. Writing to the raw response
(ctx.res) is not supported. The runtime writes the HTTP response.
```

You return `{ status?, headers?, body? }` and the runtime decides how to encode
it. A string becomes `text/plain`; a buffer becomes `application/octet-stream`;
an object, number or boolean becomes JSON. `204` and `304` are written without a
body, and `HEAD` gets the headers a `GET` would send, including the length, and
no bytes.

That sounds restrictive until you have written a handler that streams half a
response and then throws. Here that cannot happen, because the handler never had
the pen.

## Returning a response halts the pipeline

A stage may return a response instead of continuing. When it does, the runtime
skips the remaining stages and jumps to `send` — and it runs only the **builtin**
send, not hooks inserted before it.

That detail cost us an afternoon. We wanted one place to add security headers to
every response, so we inserted a hook before `send`. It never ran for the pages
the static stage served, because that stage had already returned a response and
the pipeline jumped straight past the hook. The fix was to wrap responses where
they are produced instead of asking the pipeline for a stage that runs on the way
out.

The lesson generalises: hooks are reliable on the way *in*, not on the way out.

## Hooks, and where they belong

Two methods shape the pipeline: `before(name, stage)` inserts ahead of a named
stage, and `replace(name, stage)` swaps a builtin one. A validation stage that
understands a schema instead of a `.required` list is a `replace("validate", …)`.

The website this post is published on uses exactly one hook on the way in:

```ts
app.before("route", async (ctx) => {
  const result = await staticStage(ctx);
  return result === undefined ? undefined : secure(result);
});
```

Anything not under `/api` is resolved as a file and answered immediately; the API
routes fall through to the router. The response is wrapped with the security
headers on its way out of the stage, not by a later hook, for the reason above.

## Listening

The last piece is deliberately boring. `listen(port, options)` returns the Node
server, accepts a host, body limit and the timeouts, and logs a line unless you
pass `onListening`. There is no cluster, no worker pool and no
inbound TLS listener; those belong to the host, and pretending otherwise would
make the small surface larger than it is.

Eight stages, one writer, one place to look when something is wrong. That is the
whole lifecycle, and it is the part of Seltzer we rely on most.