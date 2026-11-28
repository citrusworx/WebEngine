import type { AuthUser } from "@citrusworx/miamakes-shared";
import { request } from "./client";

export type AuthResponse = {
  user: AuthUser;
  token?: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type RegisterInput = {
  email: string;
  display_name: string;
  password: string;
  invite_code?: string;
};

export function login(input: LoginInput): Promise<AuthResponse> {
  return request("/api/auth/login", { method: "POST", body: input });
}

export function register(input: RegisterInput): Promise<AuthResponse> {
  return request("/api/auth/register", { method: "POST", body: input });
}

export function logout(): Promise<{ ok: boolean }> {
  return request("/api/auth/logout", { method: "POST" });
}

export function me(): Promise<{ user: AuthUser }> {
  return request("/api/auth/me");
}
