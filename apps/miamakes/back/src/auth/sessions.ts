import { createHash, randomBytes } from "node:crypto";
import type { RequestContext } from "@citrusworx/seltzer";

export const SESSION_COOKIE = "mm_session";
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export function newSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

/** Only the hash is stored, so a database leak does not yield a live token. */
export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function sessionExpiry(now = Date.now()): string {
  return new Date(now + SESSION_TTL_MS).toISOString();
}

/** Bearer token first (mobile), then the HttpOnly cookie (web). */
export function readSessionToken(ctx: RequestContext): string | null {
  const authorization = ctx.headers.authorization?.trim();
  if (authorization) {
    const match = /^Bearer\s+(.+)$/i.exec(authorization);
    if (match) {
      return match[1].trim();
    }
  }

  const cookie = ctx.headers.cookie;
  if (!cookie) {
    return null;
  }

  for (const part of cookie.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === SESSION_COOKIE) {
      const value = rest.join("=");
      return value ? decodeURIComponent(value) : null;
    }
  }

  return null;
}

/** Mobile asks for the token in the body; web never sees it in JavaScript. */
export function wantsTokenInBody(ctx: RequestContext): boolean {
  return ctx.headers["x-client"] === "mobile";
}

export function cookieSecure(): boolean {
  const flag = process.env.COOKIE_SECURE?.trim();
  if (flag === "1") {
    return true;
  }
  if (flag === "0") {
    return false;
  }
  return process.env.NODE_ENV === "production";
}

export function sessionCookie(token: string, secure: boolean): string {
  const maxAge = Math.floor(SESSION_TTL_MS / 1000);
  return [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAge}`,
    secure ? "Secure" : "",
  ]
    .filter(Boolean)
    .join("; ");
}

export function clearSessionCookie(secure: boolean): string {
  return [
    `${SESSION_COOKIE}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=0",
    secure ? "Secure" : "",
  ]
    .filter(Boolean)
    .join("; ");
}
