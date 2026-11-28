export type Visibility = "shared" | "private";

export type Recipe = {
  id: string;
  slug: string;
  name: string;
  author: string;
  description: string;
  nutrition: string;
  prep_minutes: number;
  cook_minutes: number;
  ingredients: string[];
  steps: string[];
  photo_url: string | null;
  owner_id: string;
  category: string;
  before_you_begin: string;
  visibility: Visibility;
  created_at: string;
  updated_at: string;
};

/** Fields the form and HTTP body may set. Identity, owner, and timestamps stay on the server. */
export type RecipeWrite = {
  slug: string;
  name: string;
  author: string;
  description: string;
  nutrition: string;
  prep_minutes: number;
  cook_minutes: number;
  ingredients: string[];
  steps: string[];
  photo_url: string | null;
  category: string;
  before_you_begin: string;
  visibility: Visibility;
};

export class RecipeInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RecipeInputError";
  }
}

const SLUG_MAX = 80;
const LIST_MAX = 80;
const TEXT_MAX = 8000;

export function slugify(value: string): string {
  const slug = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, SLUG_MAX)
    .replace(/-+$/g, "");

  return slug || "recipe";
}

function payloadRecord(body: unknown): Record<string, unknown> {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new RecipeInputError("Request body must be an object");
  }
  return body as Record<string, unknown>;
}

function requiredName(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new RecipeInputError("name is required");
  }
  const name = value.trim();
  if (name.length > 160) {
    throw new RecipeInputError("name must be 160 characters or fewer");
  }
  return name;
}

function optionalText(value: unknown, field: string, fallback = ""): string {
  if (value === undefined || value === null) {
    return fallback;
  }
  if (typeof value !== "string") {
    throw new RecipeInputError(`${field} must be a string`);
  }
  const text = value.trim();
  if (text.length > TEXT_MAX) {
    throw new RecipeInputError(`${field} must be ${TEXT_MAX} characters or fewer`);
  }
  return text;
}

function optionalNullable(value: unknown, field: string, fallback: string | null): string | null {
  if (value === undefined) {
    return fallback;
  }
  if (value === null || value === "") {
    return null;
  }
  if (typeof value !== "string") {
    throw new RecipeInputError(`${field} must be a string`);
  }
  const text = value.trim();
  if (!text) {
    return null;
  }
  if (text.length > 500) {
    throw new RecipeInputError(`${field} must be 500 characters or fewer`);
  }
  return text;
}

/** Uploaded media paths or absolute http(s) URLs. No other schemes or relative paths. */
function photoUrl(value: unknown, fallback: string | null): string | null {
  if (value === undefined) {
    return fallback;
  }
  if (value === null || value === "") {
    return null;
  }
  if (typeof value !== "string") {
    throw new RecipeInputError("photo_url must be a string");
  }

  const text = value.trim();
  if (!text) {
    return null;
  }
  if (text.length > 500) {
    throw new RecipeInputError("photo_url must be 500 characters or fewer");
  }
  if (/^\/media\/[A-Za-z0-9._-]+$/.test(text)) {
    return text;
  }
  if (/^https?:\/\/[^\s]+$/i.test(text)) {
    return text;
  }

  throw new RecipeInputError("photo_url must be an http(s) URL or an uploaded /media path");
}

function minutes(value: unknown, field: string): number {
  if (value === undefined || value === null || value === "") {
    return 0;
  }
  const parsed = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isInteger(parsed) || parsed < 0 || parsed > 7 * 24 * 60) {
    throw new RecipeInputError(`${field} must be a whole number of minutes from 0 to 10080`);
  }
  return parsed;
}

function stringList(value: unknown, field: string): string[] {
  if (value === undefined || value === null) {
    return [];
  }
  if (!Array.isArray(value)) {
    throw new RecipeInputError(`${field} must be a list of strings`);
  }
  if (value.length > LIST_MAX) {
    throw new RecipeInputError(`${field} can include at most ${LIST_MAX} lines`);
  }

  const lines: string[] = [];
  for (const item of value) {
    if (typeof item !== "string") {
      throw new RecipeInputError(`${field} must be a list of strings`);
    }
    const line = item.trim();
    if (!line) {
      continue;
    }
    if (line.length > 300) {
      throw new RecipeInputError(`Each ${field} line must be 300 characters or fewer`);
    }
    lines.push(line);
  }
  return lines;
}

export type RecipeSeamDefaults = {
  photo_url?: string | null;
  slug?: string | null;
  category?: string | null;
  before_you_begin?: string | null;
  visibility?: Visibility | null;
};

/** Starter shelves. The column is a slug, so a new shelf does not need a migration. */
export const STARTER_CATEGORIES = ["salads", "entrees", "appetizers"] as const;

export const VISIBILITIES: readonly Visibility[] = ["shared", "private"] as const;
export const DEFAULT_VISIBILITY: Visibility = "shared";

export function parseVisibility(value: unknown, fallback: Visibility): Visibility {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }
  if (value === "shared" || value === "private") {
    return value;
  }
  throw new RecipeInputError("visibility must be shared or private");
}

const CATEGORY_RE = /^[a-z][a-z0-9-]{0,40}$/;
const DEFAULT_CATEGORY = "entrees";

function categorySlug(value: unknown, fallback: string): string {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }
  if (typeof value !== "string") {
    throw new RecipeInputError("category must be a string");
  }
  const category = value.trim().toLowerCase().replace(/\s+/g, "-");
  if (!category) {
    return fallback;
  }
  if (!CATEGORY_RE.test(category)) {
    throw new RecipeInputError("category must be a short slug such as salads, entrees, or appetizers");
  }
  return category;
}

/**
 * Validate a create/update body.
 *
 * Omitted photo_url, category, visibility, and before_you_begin keep
 * `defaults` so a partial write does not wipe a value the form forgot.
 * An explicit empty string clears photo_url.
 */
export function parseRecipeWrite(
  body: unknown,
  defaults: RecipeSeamDefaults = {},
): RecipeWrite {
  const payload = payloadRecord(body);
  const name = requiredName(payload.name);
  const requestedSlug = optionalText(payload.slug, "slug");

  return {
    slug: slugify(requestedSlug || defaults.slug || name),
    name,
    author: optionalText(payload.author, "author"),
    description: optionalText(payload.description, "description"),
    nutrition: optionalText(payload.nutrition, "nutrition"),
    prep_minutes: minutes(payload.prep_minutes, "prep_minutes"),
    cook_minutes: minutes(payload.cook_minutes, "cook_minutes"),
    ingredients: stringList(payload.ingredients, "ingredients"),
    steps: stringList(payload.steps, "steps"),
    photo_url: photoUrl(payload.photo_url, defaults.photo_url ?? null),
    category: categorySlug(payload.category, defaults.category || DEFAULT_CATEGORY),
    before_you_begin: optionalText(
      payload.before_you_begin,
      "before_you_begin",
      defaults.before_you_begin ?? "",
    ),
    visibility: parseVisibility(payload.visibility, defaults.visibility ?? DEFAULT_VISIBILITY),
  };
}

export function recipeTimestamp(value: unknown): string {
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === "string" && value.trim()) {
    return value;
  }
  return new Date(0).toISOString();
}

export function recipeStringList(value: unknown): string[] {
  if (typeof value === "string") {
    try {
      return recipeStringList(JSON.parse(value) as unknown);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is string => typeof item === "string");
}

export function recipeFromRow(row: Record<string, unknown>): Recipe {
  return {
    id: String(row.id ?? ""),
    slug: String(row.slug ?? ""),
    name: String(row.name ?? ""),
    author: typeof row.author === "string" ? row.author : "",
    description: typeof row.description === "string" ? row.description : "",
    nutrition: typeof row.nutrition === "string" ? row.nutrition : "",
    prep_minutes: Number.isFinite(Number(row.prep_minutes)) ? Math.trunc(Number(row.prep_minutes)) : 0,
    cook_minutes: Number.isFinite(Number(row.cook_minutes)) ? Math.trunc(Number(row.cook_minutes)) : 0,
    ingredients: recipeStringList(row.ingredients),
    steps: recipeStringList(row.steps),
    photo_url: typeof row.photo_url === "string" && row.photo_url ? row.photo_url : null,
    owner_id: String(row.owner_id ?? ""),
    category: typeof row.category === "string" && row.category ? row.category : DEFAULT_CATEGORY,
    before_you_begin: typeof row.before_you_begin === "string" ? row.before_you_begin : "",
    visibility: row.visibility === "private" ? "private" : DEFAULT_VISIBILITY,
    created_at: recipeTimestamp(row.created_at),
    updated_at: recipeTimestamp(row.updated_at),
  };
}
