import type { Recipe } from "@citrusworx/miamakes-shared";
import { categoryLabel } from "../categories";
import { formatPair } from "../format";
import { mediaUrl } from "../lib/media";

export function RecipeCard(props: { recipe: Recipe }) {
  const recipe = props.recipe;

  return (
    <article class="mm-recipe-card">
      {recipe.photo_url ? (
        <img class="mm-card-photo" src={mediaUrl(recipe.photo_url) ?? ""} alt="" loading="lazy" />
      ) : null}
      <div class="mm-card-top">
        <span class="mm-card-category">{categoryLabel(recipe.category)}</span>
        {recipe.visibility === "private" ? <span class="mm-badge">Private</span> : null}
      </div>
      <h2 font="playfair-display" fontSize="lg">
        <a href={`/recipes/${recipe.slug}`}>{recipe.name}</a>
      </h2>
      <p class="mm-card-author">{recipe.author || "Mia"}</p>
      <p class="mm-card-description">{recipe.description || "No note written down yet."}</p>
      <div class="mm-card-foot">
        <span>{formatPair(recipe.prep_minutes, recipe.cook_minutes)}</span>
        <a class="mm-card-link" href={`/recipes/${recipe.slug}`}>
          Read recipe
        </a>
      </div>
    </article>
  );
}
