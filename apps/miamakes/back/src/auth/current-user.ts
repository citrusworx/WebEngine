import { authUserFromRow, type AuthUser } from "@citrusworx/miamakes-shared";
import { response, type RequestContext, type ResponseData } from "@citrusworx/seltzer";
import type { Store } from "../store/index.js";
import { hashSessionToken, readSessionToken } from "./sessions.js";

export type AuthResult = { user: AuthUser; response?: undefined } | { user?: undefined; response: ResponseData };

export async function currentUser(store: Store, ctx: RequestContext): Promise<AuthUser | null> {
  const token = readSessionToken(ctx);
  if (!token) {
    return null;
  }

  const session = await store.sessions.liveByTokenHash(hashSessionToken(token));
  if (!session) {
    return null;
  }

  const row = await store.users.byId(session.user_id);
  if (!row) {
    return null;
  }

  return authUserFromRow({
    id: row.id,
    email: row.email,
    display_name: row.display_name,
    created_at: row.created_at,
  });
}

export async function requireUser(store: Store, ctx: RequestContext): Promise<AuthResult> {
  const user = await currentUser(store, ctx);
  if (!user) {
    return { response: response({ status: 401, body: { error: "Sign in required" } }) };
  }
  return { user };
}
