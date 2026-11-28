import { randomUUID, createHash, timingSafeEqual } from "node:crypto";
import {
  authUserFromRow,
  parseLogin,
  parseRegistration,
  UserInputError,
  type AuthUser,
} from "@citrusworx/miamakes-shared";
import { response, type ResponseData, type Route } from "@citrusworx/seltzer";
import { currentUser } from "../auth/current-user.js";
import { burnPasswordCheck, hashPassword, verifyPassword } from "../auth/password.js";
import {
  clearSessionCookie,
  cookieSecure,
  hashSessionToken,
  newSessionToken,
  readSessionToken,
  sessionCookie,
  sessionExpiry,
} from "../auth/sessions.js";
import { ConflictError, type Store, type UserRow } from "../store/index.js";
import type { AppContext } from "../types/context.js";

function newId(prefix: string): string {
  return `${prefix}_${randomUUID()}`;
}

function badRequest(message: string): ResponseData {
  return { status: 400, body: { error: message } };
}

function unauthorized(): ResponseData {
  return response({ status: 401, body: { error: "Email or password is incorrect" } });
}

function conflict(field: string): ResponseData {
  return response({ status: 409, body: { error: `${field} is already taken` } });
}

function forbidden(): ResponseData {
  return response({ status: 403, body: { error: "That invite code is not valid" } });
}

/** Hash both sides so the comparison is length-independent and constant time. */
function inviteMatches(provided: string, expected: string): boolean {
  const left = createHash("sha256").update(provided).digest();
  const right = createHash("sha256").update(expected).digest();
  return timingSafeEqual(left, right);
}

function publicAuthUser(row: UserRow): AuthUser {
  return authUserFromRow({
    id: row.id,
    email: row.email,
    display_name: row.display_name,
    created_at: row.created_at,
  });
}

async function startSession(store: Store, userId: string): Promise<string> {
  const token = newSessionToken();
  await store.sessions.create({
    id: newId("ses"),
    token_hash: hashSessionToken(token),
    user_id: userId,
    expires_at: sessionExpiry(),
  });
  return token;
}

function sessionResponse(
  ctx: AppContext,
  row: UserRow,
  token: string,
  status: number,
): ResponseData {
  const body: Record<string, unknown> = { user: publicAuthUser(row) };
  if (ctx.headers["x-client"] === "mobile") {
    body.token = token;
  }

  return {
    status,
    headers: { "Set-Cookie": sessionCookie(token, cookieSecure()) },
    body,
  };
}

async function register(ctx: AppContext): Promise<ResponseData> {
  let input;
  try {
    input = parseRegistration(ctx.body);
  } catch (error) {
    if (error instanceof UserInputError) {
      return badRequest(error.message);
    }
    throw error;
  }

  const store = ctx.locals.store;
  if (ctx.locals.inviteCode && !inviteMatches(input.invite_code ?? "", ctx.locals.inviteCode)) {
    return forbidden();
  }

  if (await store.users.byEmail(input.email)) {
    return conflict("email");
  }

  let row: UserRow;
  try {
    row = await store.users.create({
      id: newId("usr"),
      email: input.email,
      display_name: input.display_name,
      password_hash: await hashPassword(input.password),
    });
  } catch (error) {
    if (error instanceof ConflictError) {
      return conflict(error.field);
    }
    throw error;
  }

  return sessionResponse(ctx, row, await startSession(store, row.id), 201);
}

async function login(ctx: AppContext): Promise<ResponseData> {
  let input;
  try {
    input = parseLogin(ctx.body);
  } catch (error) {
    if (error instanceof UserInputError) {
      return badRequest(error.message);
    }
    throw error;
  }

  const store = ctx.locals.store;
  const row = await store.users.byEmail(input.email);
  if (!row) {
    await burnPasswordCheck(input.password);
    return unauthorized();
  }

  if (!(await verifyPassword(input.password, row.password_hash))) {
    return unauthorized();
  }

  return sessionResponse(ctx, row, await startSession(store, row.id), 200);
}

async function logout(ctx: AppContext): Promise<ResponseData> {
  const token = readSessionToken(ctx);
  if (token) {
    await ctx.locals.store.sessions.remove(hashSessionToken(token));
  }

  return {
    status: 200,
    headers: { "Set-Cookie": clearSessionCookie(cookieSecure()) },
    body: { ok: true },
  };
}

async function me(ctx: AppContext): Promise<ResponseData> {
  const user = await currentUser(ctx.locals.store, ctx);
  if (!user) {
    return { status: 401, body: { error: "Sign in required" } };
  }
  return { body: { user } };
}

export const authRoutes: Route<AppContext>[] = [
  { method: "POST", path: "/api/auth/register", handler: register },
  { method: "POST", path: "/api/auth/login", handler: login },
  { method: "POST", path: "/api/auth/logout", handler: logout },
  { method: "GET", path: "/api/auth/me", handler: me },
];
