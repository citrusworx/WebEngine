import type { Recipe, Visibility } from "@citrusworx/miamakes-shared";
import { request } from "./client";

/**
 * The form sends only the fields it owns. photo_url is included so a picked
 * image can be attached, or cleared with null.
 */
export type RecipeInput = {
  name: string;
  author: string;
  description: string;
  nutrition: string;
  prep_minutes: number;
  cook_minutes: number;
  ingredients: string[];
  steps: string[];
  slug?: string;
  category?: string;
  before_you_begin?: string;
  visibility?: Visibility;
  photo_url?: string | null;
};

export function listRecipes(): Promise<Recipe[]> {
  return request("/api/recipes");
}

export function listRecipesByCategory(category: string): Promise<Recipe[]> {
  return request(`/api/recipes/category/${encodeURIComponent(category)}`);
}

export function getRecipeBySlug(slug: string): Promise<Recipe> {
  return request(`/api/recipes/slug/${encodeURIComponent(slug)}`);
}

export function createRecipe(input: RecipeInput): Promise<Recipe> {
  return request("/api/recipes", { method: "POST", body: input });
}

export function updateRecipe(id: string, input: RecipeInput): Promise<Recipe> {
  return request(`/api/recipes/${encodeURIComponent(id)}`, { method: "PUT", body: input });
}

export function deleteRecipe(id: string): Promise<{ ok: boolean; id: string }> {
  return request(`/api/recipes/${encodeURIComponent(id)}`, { method: "DELETE" });
}
