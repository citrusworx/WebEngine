import { Signal } from "@citrusworx/sigjs";
import type { AuthUser } from "@citrusworx/miamakes-shared";
import { login, logout, me, register, type LoginInput, type RegisterInput } from "../api/auth";

/** The signed-in account, or null. Pages read this through `Render`. */
export const currentUser = Signal<AuthUser | null>(null);

/** False until the initial /api/auth/me check settles. */
export const authReady = Signal(false);

export async function loadSession(): Promise<void> {
  try {
    const result = await me();
    currentUser.set(result.user);
  } catch {
    currentUser.set(null);
  } finally {
    authReady.set(true);
  }
}

export async function signIn(input: LoginInput): Promise<AuthUser> {
  const result = await login(input);
  currentUser.set(result.user);
  return result.user;
}

export async function signUp(input: RegisterInput): Promise<AuthUser> {
  const result = await register(input);
  currentUser.set(result.user);
  return result.user;
}

export async function signOut(): Promise<void> {
  try {
    await logout();
  } finally {
    currentUser.set(null);
  }
}
