import { describe, expect, it } from "vitest";
import { parseRecipeWrite, RecipeInputError, slugify } from "./recipe.js";

describe("slugify", () => {
  it("turns a recipe name into a url slug", () => {
    expect(slugify("Sunday Cinnamon Rolls")).toBe("sunday-cinnamon-rolls");
    expect(slugify("  Lemon & Rosemary! ")).toBe("lemon-rosemary");
    expect(slugify("***")).toBe("recipe");
  });
});

describe("parseRecipeWrite", () => {
  it("keeps ingredients and steps as string lists and defaults empty times", () => {
    expect(
      parseRecipeWrite({
        name: " Peach cobbler ",
        ingredients: [" peaches ", "", " biscuit dough "],
        steps: [" Bake until bubbling "],
      }),
    ).toMatchObject({
      slug: "peach-cobbler",
      name: "Peach cobbler",
      author: "",
      prep_minutes: 0,
      cook_minutes: 0,
      ingredients: ["peaches", "biscuit dough"],
      steps: ["Bake until bubbling"],
      photo_url: null,
      category: "entrees",
      before_you_begin: "",
      visibility: "shared",
    });
  });

  it("keeps a new category slug and the before-you-begin note", () => {
    const parsed = parseRecipeWrite({
      name: "Quinoa Salad",
      category: " Desserts ",
      before_you_begin: " Rinse the greens. ",
    });

    expect(parsed.category).toBe("desserts");
    expect(parsed.before_you_begin).toBe("Rinse the greens.");
  });

  it("keeps an omitted category and note from the saved recipe", () => {
    const parsed = parseRecipeWrite(
      { name: "Quinoa Salad" },
      { category: "salads", before_you_begin: "Dry the greens." },
    );

    expect(parsed.category).toBe("salads");
    expect(parsed.before_you_begin).toBe("Dry the greens.");
  });

  it("rejects a category that is not a short slug", () => {
    expect(() => parseRecipeWrite({ name: "Soup", category: "!!!" })).toThrow(/category/);
  });

  it("keeps an omitted photo and visibility from the saved recipe", () => {
    const parsed = parseRecipeWrite(
      { name: "Peach cobbler", prep_minutes: "20", cook_minutes: 45 },
      { photo_url: "/media/cobbler.jpg", visibility: "private" },
    );

    expect(parsed.prep_minutes).toBe(20);
    expect(parsed.cook_minutes).toBe(45);
    expect(parsed.photo_url).toBe("/media/cobbler.jpg");
    expect(parsed.visibility).toBe("private");
  });

  it("accepts uploaded and http photos, and rejects other relative paths", () => {
    expect(parseRecipeWrite({ name: "Soup", photo_url: "/media/a1.jpg" }).photo_url).toBe(
      "/media/a1.jpg",
    );
    expect(
      parseRecipeWrite({ name: "Soup", photo_url: "https://example.com/soup.jpg" }).photo_url,
    ).toBe("https://example.com/soup.jpg");
    expect(parseRecipeWrite({ name: "Soup", photo_url: null }).photo_url).toBeNull();
    expect(() => parseRecipeWrite({ name: "Soup", photo_url: "photos/soup.jpg" })).toThrow(
      /photo_url/,
    );
    expect(() => parseRecipeWrite({ name: "Soup", photo_url: "javascript:alert(1)" })).toThrow(
      /photo_url/,
    );
  });

  it("accepts a shared or private visibility and rejects anything else", () => {
    expect(parseRecipeWrite({ name: "Soup", visibility: "private" }).visibility).toBe("private");
    expect(parseRecipeWrite({ name: "Soup", visibility: "shared" }).visibility).toBe("shared");
    expect(() => parseRecipeWrite({ name: "Soup", visibility: "world" })).toThrow(/visibility/);
  });

  it("rejects a missing name, bad lists, and negative times", () => {
    expect(() => parseRecipeWrite({ name: "   " })).toThrow(RecipeInputError);
    expect(() => parseRecipeWrite({ name: "Soup", ingredients: "tomatoes" })).toThrow(
      /ingredients must be a list/,
    );
    expect(() => parseRecipeWrite({ name: "Soup", prep_minutes: -5 })).toThrow(/prep_minutes/);
    expect(() => parseRecipeWrite({ name: "Soup", steps: ["ok", 2] })).toThrow(/steps must be a list/);
  });
});
