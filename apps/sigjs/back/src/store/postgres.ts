import { createPgAdapter } from "@citrusworx/nectarine/adapters/pg";
import type { DatabaseCredentials } from "@citrusworx/nectarine/config";
import type { QueryResultRow } from "pg";
import { applyNamedMigrations } from "./named-ddl.js";
import { namedQuery, type NamedQuery } from "./named-queries.js";
import type { Example, SeedExample, StoreHandle } from "./types.js";

function readCount(result: { rows: Record<string, unknown>[] } | null): number {
  const raw = result?.rows[0]?.count;
  const count = typeof raw === "number" ? raw : Number(raw);
  return Number.isFinite(count) ? count : 0;
}

function stamp(value: unknown): string {
  if (value instanceof Date) {
    return value.toISOString();
  }
  return String(value ?? "");
}

function exampleFromRow(row: Record<string, unknown>): Example {
  return {
    id: String(row.id ?? ""),
    slug: String(row.slug ?? ""),
    title: String(row.title ?? ""),
    summary: String(row.summary ?? ""),
    language: String(row.language ?? "ts"),
    code: String(row.code ?? ""),
    sort_order: Number(row.sort_order ?? 0),
    created_at: stamp(row.created_at)
  };
}

export function createPostgresStore(credentials: DatabaseCredentials): StoreHandle {
  const db = createPgAdapter(credentials);

  async function run<T extends QueryResultRow>(
    name: NamedQuery,
    params: readonly unknown[] = []
  ) {
    return db.query<T>(namedQuery(name), params);
  }

  return {
    kind: "postgres",

    async connect() {
      await db.connect();
    },

    async migrate() {
      return applyNamedMigrations(db);
    },

    async close() {
      await db.disconnect().catch(() => undefined);
    },

    examples: {
      async list() {
        const result = await run<Record<string, unknown>>("listExamples");
        return (result?.rows ?? []).map(exampleFromRow);
      },

      async bySlug(slug: string) {
        const result = await run<Record<string, unknown>>("bySlug", [slug]);
        const row = result?.rows[0];
        return row ? exampleFromRow(row) : null;
      },

      async count() {
        return readCount(await run("countExamples"));
      },

      async seed(rows: SeedExample[]) {
        for (const row of rows) {
          await run("seedExample", [
            row.id,
            row.slug,
            row.title,
            row.summary,
            row.language,
            row.code,
            row.sort_order
          ]);
        }
      }
    }
  };
}
