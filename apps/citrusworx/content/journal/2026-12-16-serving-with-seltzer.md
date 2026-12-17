---
title: Serving the site with Seltzer
publishedAt: 2026-12-16
category: Architecture notes
summary: The website now runs on one Seltzer process instead of nginx, and the stylesheet ships as brotli from a build-time sidecar.
---

The website you are reading is served by Seltzer, the same HTTP runtime this
company publishes, rather than by a reverse proxy in front of it. That was not
the first design. The first design put nginx at the edge and a small Seltzer
service behind it for a read-only content API.

It worked, and it was the wrong shape for this site. If the flagship application
cannot be served by the stack it describes, the claim is decorative.

## What the process does now

One Node process owns four jobs:

- resolve a URL to a file under the built site
- answer conditional requests from the file's ETag
- choose a compressed representation the client accepts
- serve the three API routes that expose the product register

There is no proxy and no second server. The response is written by the runtime,
not by a handler, which is a constraint worth understanding: handlers return
data, and the runtime writes the socket.

```ts
app.before("route", async (ctx) => {
  const result = await staticStage(ctx);
  return result === undefined ? undefined : secure(result);
});
```

## The measurement that decided it

Serving files from Node is not automatically faster than nginx. It was slower:
2,824 ms to 3,016 ms for Largest Contentful Paint on an emulated slow 4G
connection. What changed the number was not the server. It was the transfer.

The stylesheet is 2.4 MB uncompressed and 264 kB gzipped. As brotli, compressed
once at build time and stored beside the file, it is 120 kB. The slow-4G result
moved from 3,016 ms to 2,232 ms, which is inside the 2,500 ms objective the
previous build missed.

The lesson is not that Node is fast. It is that a static site should compress its
files when it builds them, not when a reader asks for them.