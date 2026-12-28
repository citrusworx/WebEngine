import assert from "node:assert/strict";
import test from "node:test";
import {
  decideHost,
  HOST_ROOTS,
  ORIGINS,
  ROOT_IDS,
  isApiPath,
  normalizeHost
} from "../src/hosts.ts";
import { HOST_TO_ROOT, SITES } from "../../front/src/site.config.mjs";

test("the apex and www serve the umbrella root", () => {
  assert.deepEqual(decideHost("kiwiengine.org"), { kind: "serve", root: "umbrella" });
  assert.deepEqual(decideHost("www.kiwiengine.org"), { kind: "serve", root: "umbrella" });
});

test("the web host serves the web root", () => {
  assert.deepEqual(decideHost("web.kiwiengine.org"), { kind: "serve", root: "web" });
});

test("the docs host serves the docs root, not a redirect", () => {
  assert.deepEqual(decideHost("docs.kiwiengine.org"), { kind: "serve", root: "docs" });
});

test("loopback serves the web root", () => {
  assert.deepEqual(decideHost("localhost:3011"), { kind: "serve", root: "web" });
  assert.deepEqual(decideHost("127.0.0.1:5173"), { kind: "serve", root: "web" });
  assert.deepEqual(decideHost("127.0.0.5"), { kind: "serve", root: "web" });
});

test("an unknown host is rejected with 404 and never redirected", () => {
  assert.deepEqual(decideHost("typo.kiwiengine.org:443"), { kind: "reject", status: 404 });
  assert.deepEqual(decideHost("kiwiengine.org.evil.example"), {
    kind: "reject",
    status: 404
  });
  assert.deepEqual(decideHost("203.0.113.10"), { kind: "reject", status: 404 });
});

test("host matching is case-insensitive and ignores the port", () => {
  assert.equal(normalizeHost("WEB.KiwiEngine.ORG:8443"), "web.kiwiengine.org");
  assert.deepEqual(decideHost("WEB.KiwiEngine.ORG:8443"), { kind: "serve", root: "web" });
});

test("IPv6 loopback keeps its brackets", () => {
  assert.equal(normalizeHost("[::1]:3011"), "[::1]");
  assert.deepEqual(decideHost("[::1]:3011"), { kind: "serve", root: "web" });
});

test("a missing Host is allowed so local socket health checks work", () => {
  assert.deepEqual(decideHost(undefined), { kind: "serve", root: "web" });
});

test("the API path is recognised for every host", () => {
  assert.equal(isApiPath("/api"), true);
  assert.equal(isApiPath("/api/health"), true);
  assert.equal(isApiPath("/api/stack"), true);
  assert.equal(isApiPath("/apix"), false);
  assert.equal(isApiPath("/"), false);
});

test("the host map agrees with the route table", () => {
  assert.deepEqual(HOST_TO_ROOT, HOST_ROOTS);

  for (const id of ROOT_IDS) {
    assert.equal(SITES[id].origin, ORIGINS[id], `${id} origin`);
    assert.ok(SITES[id].hosts.length > 0, `${id} has a host`);
    assert.ok(
      SITES[id].pages.some((page) => page.path === "/" && page.built),
      `${id} builds an index`
    );
    assert.equal(
      SITES[id].hosts.every((host) => HOST_ROOTS[host] === id),
      true,
      `${id} hosts map back`
    );
  }

  for (const [host, root] of Object.entries(HOST_ROOTS)) {
    assert.ok(SITES[root].hosts.includes(host), `${host} is declared on ${root}`);
  }
});
