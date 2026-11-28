import { Signal } from "@citrusworx/sigjs";
import type { Recipe } from "@citrusworx/miamakes-shared";
import { listRecipes } from "../api/recipes";
import { CATEGORIES, categoryLabel, extraCategories } from "../categories";
import { LinkButton } from "../components/LinkButton";
import { RecipeCard } from "../components/RecipeCard";
import { Render } from "../render";

function messageOf(reason: unknown, fallback: string): string {
  return reason instanceof Error ? reason.message : fallback;
}

export function Recipes() {
  const recipes = Signal<Recipe[] | null>(null);
  const error = Signal("");
  const filter = Signal("all");

  void listRecipes()
    .then((rows) => recipes.set(rows))
    .catch((reason: unknown) => error.set(messageOf(reason, "Could not load the recipe box.")));

  return (
    <div class="mm-page">
      <header class="mm-page-head">
        <div class="mm-page-head-copy">
          <p class="mm-eyebrow">The recipe box</p>
          <h1 font="playfair-display">Recipes</h1>
          <p>Everything shared with the kitchen, plus your own private drafts.</p>
        </div>
        <LinkButton href="/recipes/new" label="Add a recipe" />
      </header>

      <Render>
        {() => {
          const message = error.get();
          if (message) {
            return <p class="mm-error" role="alert">{message}</p>;
          }

          const rows = recipes.get();
          if (!rows) {
            return <p class="mm-note">Looking through the recipe box…</p>;
          }

          const ids = [
            "all",
            ...CATEGORIES.map((category) => category.id),
            ...extraCategories(rows.map((recipe) => recipe.category)),
          ];
          const active = filter.get();
          const visible = active === "all" ? rows : rows.filter((recipe) => recipe.category === active);

          return (
            <div class="mm-recipes" stack gap="cozy">
              <div class="mm-chips" role="group" aria-label="Filter by shelf">
                {ids.map((id) => (
                  <button
                    type="button"
                    class={active === id ? "mm-chip mm-chip-active" : "mm-chip"}
                    aria-pressed={active === id}
                    onclick={() => filter.set(id)}
                  >
                    {id === "all" ? "All" : categoryLabel(id)}
                  </button>
                ))}
              </div>

              <p class="mm-note">
                {visible.length} {visible.length === 1 ? "recipe" : "recipes"}
                {active === "all" ? "" : ` on the ${categoryLabel(active)} shelf`}.
              </p>

              {visible.length === 0 ? (
                <p class="mm-note">
                  Nothing here yet. <a href="/recipes/new">Add a recipe</a> and it will wait on this
                  shelf.
                </p>
              ) : (
                <div class="mm-grid">
                  {visible.map((recipe) => (
                    <RecipeCard recipe={recipe} />
                  ))}
                </div>
              )}
            </div>
          );
        }}
      </Render>
    </div>
  );
}
