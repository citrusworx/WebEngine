export type CategoryShelf = {
  id: string;
  label: string;
  surface: string;
  blurb: string;
};

/** Starter shelves. The API treats a category as a short slug, not an enum. */
export const CATEGORIES: readonly CategoryShelf[] = [
  {
    id: "salads",
    label: "Salads",
    surface: "mm-photo-salads",
    blurb: "Bright bowls, cold plates, and whatever the garden gave up that morning.",
  },
  {
    id: "entrees",
    label: "Entrees",
    surface: "mm-photo-entrees",
    blurb: "The center of the table. Weeknights and slow Sundays both live here.",
  },
  {
    id: "appetizers",
    label: "Appetizers",
    surface: "mm-photo-appetizers",
    blurb: "Small plates to put out while the rest of dinner is still on the stove.",
  },
];

const KNOWN = new Set(CATEGORIES.map((category) => category.id));

export function categoryLabel(id: string): string {
  const known = CATEGORIES.find((category) => category.id === id);
  if (known) {
    return known.label;
  }
  return id
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function categorySurface(id: string): string {
  return CATEGORIES.find((category) => category.id === id)?.surface ?? "mm-photo-extra";
}

export function extraCategories(ids: readonly string[]): string[] {
  const seen = new Set<string>();
  const extras: string[] = [];
  for (const id of ids) {
    if (!id || KNOWN.has(id) || seen.has(id)) {
      continue;
    }
    seen.add(id);
    extras.push(id);
  }
  return extras;
}
