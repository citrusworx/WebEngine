/*
  HTTP-level host-routing matrix.

  `app.ts` imports its siblings with `.js` specifiers, so this test runs against
  the compiled server (`yarn test:server` builds first). The fixture is a
  three-root tree in a temporary directory, not `front/dist`: the routing rules
  are what is under test, and they must not depend on the real build.

  The request helper is `node:http` on purpose. `fetch` normalises `..` segments
  before sending, which would make a traversal test pass without ever exercising
  the server's own guard.
*/

import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import http from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import { createApp } from "../dist/app.js";

const HOSTS = {
  umbrella: ["kiwiengine.org", "www.kiwiengine.org"],
  web: ["web.kiwiengine.org"],
  docs: ["docs.kiwiengine.org"]
};

const INLINE = "<script>document.documentElement.setAttribute('data-ready','1');</script>";

const page = (marker, body) =>
  `<!doctype html><html lang="en"><head><title>${marker}</title>${INLINE}</head><body><p>${marker}</p>${body}</body></html>`;

let siteRoot;
let server;
let port;

function writeRoot(id, files) {
  const dir = path.join(siteRoot, id);
  mkdirSync(dir, { recursive: true });
  for (const [name, contents] of Object.entries(files)) {
    const file = path.join(dir, name);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, contents, "utf8");
  }
}

before(async () => {
  siteRoot = mkdtempSync(path.join(tmpdir(), "kiwiengine-hosts-"));

  writeRoot("umbrella", {
    "index.html": page("umbrella-root"),
    "404.html": page("umbrella-404")
  });
  writeRoot("web", {
    "index.html": page("web-root"),
    "404.html": page("web-404"),
    "stack/index.html": page("web-stack")
  });
  writeRoot("docs", {
    "index.html": page("docs-root"),
    "404.html": page("docs-404")
  });

  // A canary beside the roots: if traversal escaped, this file would be served.
  writeFileSync(path.join(siteRoot, "canary.txt"), "CANARY-ESCAPED\n", "utf8");

  const app = createApp({ siteRoot });
  server = app.listen(0, { host: "127.0.0.1", onListening: () => undefined });
  if (!server.listening) {
    await new Promise((resolve, reject) => {
      server.once("listening", resolve);
      server.once("error", reject);
    });
  }
  port = server.address().port;
});

after(() => {
  server?.close();
  if (siteRoot) {
    rmSync(siteRoot, { recursive: true, force: true });
  }
});

function request(host, pathname, method = "GET") {
  return new Promise((resolve, reject) => {
    const req = http.request(
      { host: "127.0.0.1", port, method, path: pathname, headers: { host } },
      (res) => {
        let body = "";
        res.setEncoding("utf8");
        res.on("data", (chunk) => {
          body += chunk;
        });
        res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body }));
      }
    );
    req.on("error", reject);
    req.end();
  });
}

test("each host serves its own root", async () => {
  for (const host of HOSTS.umbrella) {
    const res = await request(host, "/");
    assert.equal(res.status, 200, host);
    assert.match(res.body, /umbrella-root/);
    assert.doesNotMatch(res.body, /web-root|docs-root/);
  }

  const web = await request("web.kiwiengine.org", "/");
  assert.equal(web.status, 200);
  assert.match(web.body, /web-root/);

  const stack = await request("web.kiwiengine.org", "/stack/");
  assert.equal(stack.status, 200);
  assert.match(stack.body, /web-stack/);

  const docs = await request("docs.kiwiengine.org", "/");
  assert.equal(docs.status, 200);
  assert.match(docs.body, /docs-root/);
});

test("no response is a redirect", async () => {
  const cases = [
    ...HOSTS.umbrella.map((host) => [host, "/"]),
    ["web.kiwiengine.org", "/stack/"],
    ["docs.kiwiengine.org", "/"],
    ["typo.kiwiengine.org", "/stack/"]
  ];
  for (const [host, pathname] of cases) {
    const res = await request(host, pathname);
    assert.ok(res.status === 200 || res.status === 404, `${host}${pathname}: ${res.status}`);
    assert.equal(res.headers.location, undefined, `${host}${pathname} sent a Location`);
  }
});

test("an unknown host gets 404 and no site content", async () => {
  for (const pathname of ["/", "/stack/", "/docs/", "/api/nope"]) {
    const res = await request("typo.kiwiengine.org", pathname);
    assert.equal(res.status, 404, pathname);
    assert.doesNotMatch(res.body, /umbrella-root|web-root|docs-root/);
    assert.equal(res.headers.location, undefined);
  }
});

test("/api/health answers on every host, including an unknown one", async () => {
  const hosts = [
    ...HOSTS.umbrella,
    ...HOSTS.web,
    ...HOSTS.docs,
    "typo.kiwiengine.org",
    "127.0.0.1"
  ];
  for (const host of hosts) {
    const res = await request(host, "/api/health");
    assert.equal(res.status, 200, host);
    const payload = JSON.parse(res.body);
    assert.equal(payload.ok, true, host);
  }
});

test("the web root does not serve /docs/", async () => {
  const res = await request("web.kiwiengine.org", "/docs/");
  assert.equal(res.status, 404);
  assert.match(res.body, /web-404/);
});

test("each root serves its own error document", async () => {
  assert.match((await request("web.kiwiengine.org", "/nope")).body, /web-404/);
  assert.match((await request("docs.kiwiengine.org", "/nope")).body, /docs-404/);
  assert.match((await request("kiwiengine.org", "/nope")).body, /umbrella-404/);
});

test("path traversal is blocked for every root", async () => {
  const attempts = [
    "/../../etc/passwd",
    "/..%2f..%2fetc%2fpasswd",
    "/%2e%2e/%2e%2e/etc/passwd",
    "/stack/../../../etc/passwd",
    "/docs/../../etc/passwd",
    "/./../../etc/passwd",
    "/../canary.txt",
    "/..%2fcanary.txt",
    "/%2e%2e%2fcanary.txt"
  ];

  for (const host of [...HOSTS.umbrella, ...HOSTS.web, ...HOSTS.docs]) {
    for (const attempt of attempts) {
      const res = await request(host, attempt);
      assert.ok(res.status === 404 || res.status === 400, `${host} ${attempt}: ${res.status}`);
      assert.doesNotMatch(res.body, /root:x:0:0/, `${host} ${attempt} leaked /etc/passwd`);
      assert.doesNotMatch(res.body, /CANARY-ESCAPED/, `${host} ${attempt} escaped its root`);
    }
  }
});

test("dotfiles are not served from any root", async () => {
  const res = await request("web.kiwiengine.org", "/.env");
  assert.equal(res.status, 404);
});

test("security headers are applied to site and API responses", async () => {
  const site = await request("docs.kiwiengine.org", "/");
  assert.equal(site.headers["x-content-type-options"], "nosniff");
  assert.match(site.headers["content-security-policy"] ?? "", /default-src 'self'/);

  const api = await request("typo.kiwiengine.org", "/api/health");
  assert.equal(api.headers["x-content-type-options"], "nosniff");
  assert.match(api.headers["content-security-policy"] ?? "", /default-src 'self'/);
});
