export type Example = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  language: string;
  code: string;
  sort_order: number;
  created_at: string;
};

export type SeedExample = Omit<Example, "created_at">;

export type MigrationSummary = {
  applied: string[];
  skipped: string[];
};

/** Data access the host is allowed to use. No SQL leaves the store module. */
export type Store = {
  kind: "postgres" | "memory";

  examples: {
    list(): Promise<Example[]>;
    bySlug(slug: string): Promise<Example | null>;
    count(): Promise<number>;
    seed(rows: SeedExample[]): Promise<void>;
  };
};

/** Store plus boot lifecycle. The in-process store implements them as no-ops. */
export type StoreHandle = Store & {
  connect(): Promise<void>;
  migrate(): Promise<MigrationSummary>;
  close(): Promise<void>;
};
