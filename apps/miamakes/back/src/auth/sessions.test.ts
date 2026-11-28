import type { RequestContext } from "@citrusworx/seltzer";
import { describe, expect, it } from "vitest";
import {
  clearSessionCookie,
  hashSessionToken,
  newSessionToken,
  readSessionToken,
  sessionCookie,
  sessionExpiry,
} from "./sessions.js";

function context(headers: Record<string, string>): RequestContext {
  return { headers } as RequestContext;
}

describe("session tokens", () => {
  it("creates distinct opaque tokens and a stable hash", () => {
    const first = newSessionToken();
    const second = newSessionToken();
    expect(first).not.toBe(second);
    expect(first.length).toBeGreaterThan(40);
    expect(hashSessionToken(first)).toBe(hashSessionToken(first));
    expect(hashSessionToken(first)).not.toBe(hashSessionToken(second));
  });

  it("expires thirty days out", () => {
    const now = Date.parse("2026-10-01T00:00:00.000Z");
    expect(sessionExpiry(now)).toBe("2026-10-31T00:00:00.000Z");
  });
});

describe("readSessionToken", () => {
  it("prefers a bearer token", () => {
    expect(
      readSessionToken(
        context({ authorization: "Bearer mobile-token", cookie: "mm_session=cookie-token" }),
      ),
    ).toBe("mobile-token");
  });

  it("falls back to the session cookie", () => {
    expect(readSessionToken(context({ cookie: "other=1; mm_session=cookie-token; x=2" }))).toBe(
      "cookie-token",
    );
  });

  it("returns null when nothing is present", () => {
    expect(readSessionToken(context({}))).toBeNull();
    expect(readSessionToken(context({ cookie: "other=1" }))).toBeNull();
    expect(readSessionToken(context({ authorization: "Basic abc" }))).toBeNull();
  });
});

describe("session cookies", () => {
  it("sets HttpOnly, SameSite, and a max age", () => {
    const cookie = sessionCookie("token", false);
    expect(cookie).toContain("mm_session=token");
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=Lax");
    expect(cookie).toContain("Max-Age=2592000");
    expect(cookie).not.toContain("Secure");
  });

  it("adds Secure when asked", () => {
    expect(sessionCookie("token", true)).toContain("Secure");
  });

  it("clears with Max-Age=0", () => {
    expect(clearSessionCookie(false)).toContain("mm_session=;");
    expect(clearSessionCookie(false)).toContain("Max-Age=0");
  });
});
