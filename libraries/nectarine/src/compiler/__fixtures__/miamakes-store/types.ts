import type { Memory, Recipe, RecipeWrite } from "@citrusworx/miamakes-shared";

export type UserRow = {
  id: string;
  email: string;
  display_name: string;
  password_hash: string;
  created_at: unknown;
  updated_at: unknown;
};

export type SessionRow = {
  id: string;
  token_hash: string;
  user_id: string;
  expires_at: unknown;
  created_at: unknown;
};

export type RecipeSlug = {
  id: string;
  slug: string;
};

export type NewUser = {
  id: string;
  email: string;
  display_name: string;
  password_hash: string;
};

export type NewSession = {
  id: string;
  token_hash: string;
  user_id: string;
  expires_at: string;
};

export type NewRecipe = RecipeWrite & {
  id: string;
  owner_id: string;
};

export type NewMemory = {
  id: string;
  recipe_id: string;
  author_id: string;
  author_name: string;
  body: string;
};

export type MigrationSummary = {
  applied: string[];
  skipped: string[];
};

/** Data access the host is allowed to use. No SQL leaves this module. */
export type Store = {
  kind: "postgres" | "memory";

  users: {
    create(input: NewUser): Promise<UserRow>;
    byEmail(email: string): Promise<UserRow | null>;
    byId(id: string): Promise<UserRow | null>;
    count(): Promise<number>;
  };

  sessions: {
    create(input: NewSession): Promise<SessionRow>;
    liveByTokenHash(tokenHash: string): Promise<SessionRow | null>;
    remove(tokenHash: string): Promise<void>;
    removeExpired(): Promise<number>;
  };

  recipes: {
    listForUser(userId: string): Promise<Recipe[]>;
    listByCategoryForUser(userId: string, category: string): Promise<Recipe[]>;
    byIdForUser(userId: string, id: string): Promise<Recipe | null>;
    bySlugForUser(userId: string, slug: string): Promise<Recipe | null>;
    /** Global slug lookup for collision checks, regardless of visibility. */
    bySlugAny(slug: string): Promise<RecipeSlug | null>;
    create(input: NewRecipe): Promise<Recipe>;
    update(id: string, ownerId: string, input: RecipeWrite): Promise<Recipe | null>;
    remove(id: string, ownerId: string): Promise<boolean>;
    count(): Promise<number>;
  };

  memories: {
    listByRecipe(recipeId: string): Promise<Memory[]>;
    create(input: NewMemory): Promise<Memory>;
    update(id: string, authorId: string, body: string): Promise<Memory | null>;
    remove(id: string, authorId: string): Promise<boolean>;
  };
};

/** Store plus boot lifecycle. The in-process store implements them as no-ops. */
export type StoreHandle = Store & {
  connect(): Promise<void>;
  migrate(): Promise<MigrationSummary>;
  close(): Promise<void>;
};
