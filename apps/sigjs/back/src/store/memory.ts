import type { Example, SeedExample, StoreHandle } from "./types.js";

function cloneExample(example: Example): Example {
  return { ...example };
}

function sortExamples(left: Example, right: Example): number {
  const byOrder = left.sort_order - right.sort_order;
  return byOrder !== 0 ? byOrder : left.title.localeCompare(right.title);
}

/**
 * In-process store for local development and route tests. Same contract as the
 * Postgres store. Nothing here survives a restart.
 */
export function createMemoryStore(): StoreHandle {
  const examples = new Map<string, Example>();
  const idBySlug = new Map<string, string>();

  return {
    kind: "memory",

    async connect() {
      return undefined;
    },

    async migrate() {
      return { applied: [], skipped: [] };
    },

    async close() {
      return undefined;
    },

    examples: {
      async list() {
        return [...examples.values()].map(cloneExample).sort(sortExamples);
      },

      async bySlug(slug: string) {
        const id = idBySlug.get(slug);
        const example = id ? examples.get(id) : undefined;
        return example ? cloneExample(example) : null;
      },

      async count() {
        return examples.size;
      },

      async seed(rows: SeedExample[]) {
        for (const row of rows) {
          if (examples.has(row.id) || idBySlug.has(row.slug)) {
            continue;
          }

          const example: Example = {
            ...row,
            created_at: new Date().toISOString()
          };
          examples.set(example.id, example);
          idBySlug.set(example.slug, example.id);
        }
      }
    }
  };
}
