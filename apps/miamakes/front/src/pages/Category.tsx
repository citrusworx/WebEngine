import { Signal } from "@citrusworx/sigjs";
import type { Recipe } from "@citrusworx/miamakes-shared";
import { listRecipesByCategory } from "../api/recipes";
import { categoryLabel, categorySurface } from "../categories";
import { Banner } from "../components/Banner";
import { RecipeCard } from "../components/RecipeCard";
import { Render } from "../render";

function messageOf(reason: unknown, fallback: string): string {
  return reason instanceof Error ? reason.message : fallback;
}

export function Category(props: { category: string }) {
  const recipes = Signal<Recipe[] | null>(null);
  const error = Signal("");
  const shelf = props.category;

  void listRecipesByCategory(shelf)
    .then((rows) => recipes.set(rows))
    .catch((reason: unknown) => error.set(messageOf(reason, "Could not open that shelf.")));

  return (
    <div class="mm-page">
      <Banner
        title={categoryLabel(shelf)}
        surface={categorySurface(shelf)}
        heading="h1"
        meta="The shelf"
      />
      <div class="mm-shelf-body" stack gap="cozy">
        <p class="mm-note">
          <a href="/recipes">All recipes</a>
        </p>
        <Render>
          {() => {
            const message = error.get();
            if (message) {
              return <p class="mm-error" role="alert">{message}</p>;
            }

            const rows = recipes.get();
            if (!rows) {
              return <p class="mm-note">Looking through the shelf…</p>;
            }
            if (rows.length === 0) {
              return (
                <p class="mm-note">
                  Nothing on this shelf yet. <a href="/recipes/new">Add a recipe</a>.
                </p>
              );
            }

            return (
              <div class="mm-grid">
                {rows.map((recipe) => (
                  <RecipeCard recipe={recipe} />
                ))}
              </div>
            );
          }}
        </Render>
      </div>
    </div>
  );
}
