import type { DatabaseCredentials } from "@citrusworx/nectarine/config";
import { createMemoryStore } from "./memory.js";
import { createPostgresStore } from "./postgres.js";
import type { StoreHandle } from "./types.js";

export { ConflictError } from "./errors.js";
export { createMemoryStore } from "./memory.js";
export { createPostgresStore } from "./postgres.js";
export type * from "./types.js";

/** Postgres when credentials resolve; the in-process store otherwise. */
export function createStore(credentials: DatabaseCredentials | null): StoreHandle {
  return credentials ? createPostgresStore(credentials) : createMemoryStore();
}
