export type Memory = {
  id: string;
  recipe_id: string;
  author_id: string;
  author_name: string;
  body: string;
  created_at: string;
  updated_at: string;
};

export type MemoryWrite = {
  body: string;
};

export class MemoryInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MemoryInputError";
  }
}

const BODY_MAX = 4000;

export function parseMemoryWrite(body: unknown): MemoryWrite {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new MemoryInputError("Request body must be an object");
  }
  const payload = body as Record<string, unknown>;
  if (typeof payload.body !== "string") {
    throw new MemoryInputError("body is required");
  }
  const text = payload.body.trim();
  if (!text) {
    throw new MemoryInputError("body is required");
  }
  if (text.length > BODY_MAX) {
    throw new MemoryInputError(`body must be ${BODY_MAX} characters or fewer`);
  }
  return { body: text };
}

export function memoryTimestamp(value: unknown): string {
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === "string" && value.trim()) {
    return value;
  }
  return new Date(0).toISOString();
}

export function memoryFromRow(row: Record<string, unknown>): Memory {
  return {
    id: String(row.id ?? ""),
    recipe_id: String(row.recipe_id ?? ""),
    author_id: String(row.author_id ?? ""),
    author_name: typeof row.author_name === "string" ? row.author_name : "",
    body: typeof row.body === "string" ? row.body : "",
    created_at: memoryTimestamp(row.created_at),
    updated_at: memoryTimestamp(row.updated_at),
  };
}
