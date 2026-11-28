import { Signal } from "@citrusworx/sigjs";
import type { Recipe } from "@citrusworx/miamakes-shared";
import { deleteRecipe, getRecipeBySlug } from "../api/recipes";
import { currentUser } from "../auth/session";
import { categoryLabel, categorySurface } from "../categories";
import { Banner } from "../components/Banner";
import { LinkButton } from "../components/LinkButton";
import { MemoryThread } from "../components/MemoryThread";
import { formatTotal } from "../format";
import { mediaUrl } from "../lib/media";
import { Render } from "../render";
import { router } from "../router";

function messageOf(reason: unknown, fallback: string): string {
  return reason instanceof Error ? reason.message : fallback;
}

export function RecipeDetail(props: { slug: string }) {
  const recipe = Signal<Recipe | null>(null);
  const error = Signal("");
  const deleting = Signal(false);

  void getRecipeBySlug(props.slug)
    .then((row) => recipe.set(row))
    .catch((reason: unknown) => error.set(messageOf(reason, "That recipe isn't on the shelf.")));

  async function remove(current: Recipe): Promise<void> {
    if (!window.confirm(`Take “${current.name}” off the shelf?`)) {
      return;
    }

    deleting.set(true);
    try {
      await deleteRecipe(current.id);
      router.navigate("/recipes");
    } catch (reason) {
      error.set(messageOf(reason, "Could not delete that recipe."));
      deleting.set(false);
    }
  }

  return (
    <div class="mm-page">
      <Render>
        {() => {
          const current = recipe.get();
          const message = error.get();

          if (!current) {
            if (message) {
              return (
                <section class="mm-gate" stack gap="cozy">
                  <p class="mm-eyebrow">Not on the shelf</p>
                  <h1 font="playfair-display">Recipe not found</h1>
                  <p>{message}</p>
                  <div row gap="snug">
                    <LinkButton href="/recipes" label="Back to recipes" />
                    <LinkButton href="/" label="Back home" tone="ghost" />
                  </div>
                </section>
              );
            }
            return <p class="mm-note">Setting a place at the table…</p>;
          }

          const user = currentUser.get();
          const owner = Boolean(user && user.id === current.owner_id);

          return (
            <article class="mm-detail">
              <Banner
                title={current.name}
                surface={categorySurface(current.category)}
                photoUrl={mediaUrl(current.photo_url)}
                heading="h1"
                meta={categoryLabel(current.category)}
              />

              <div class="mm-detail-meta">
                <span>{current.author || "Mia"}</span>
                <span>{formatTotal(current.prep_minutes, current.cook_minutes)}</span>
                {current.visibility === "private" ? <span class="mm-badge">Private</span> : null}
              </div>

              <div class="mm-detail-layout">
                <aside class="mm-detail-aside" stack gap="cozy">
                  <section class="mm-panel">
                    <div surface="mm-section" class="mm-panel-bar">
                      <h2 font="playfair-display">What you will need</h2>
                    </div>
                    {current.ingredients.length === 0 ? (
                      <p class="mm-notes">No ingredients written down.</p>
                    ) : (
                      <ul class="mm-ingredients">
                        {current.ingredients.map((item) => (
                          <li>{item}</li>
                        ))}
                      </ul>
                    )}
                  </section>

                  <section class="mm-panel mm-panel-plain">
                    <h2 font="playfair-display">Before you begin</h2>
                    <p class="mm-notes">
                      {current.before_you_begin || "No notes for this one yet."}
                    </p>
                  </section>
                </aside>

                <div class="mm-detail-body" stack gap="cozy">
                  <p class="mm-lede">{current.description || "No note written down yet."}</p>

                  <section class="mm-panel">
                    <div surface="mm-section" class="mm-panel-bar">
                      <h2 font="playfair-display">Steps</h2>
                    </div>
                    {current.steps.length === 0 ? (
                      <p class="mm-notes">No steps yet.</p>
                    ) : (
                      <ol class="mm-steps">
                        {current.steps.map((item) => (
                          <li>{item}</li>
                        ))}
                      </ol>
                    )}
                  </section>

                  {current.nutrition ? <p class="mm-nutrition">{current.nutrition}</p> : null}

                  <Render>
                    {() =>
                      message ? (
                        <p class="mm-error" role="alert">{message}</p>
                      ) : null
                    }
                  </Render>

                  {owner ? (
                    <div class="mm-actions">
                      <LinkButton
                        href={`/recipes/${current.slug}/edit`}
                        label="Edit recipe"
                        tone="ghost"
                        size="sm"
                      />
                      <button
                        type="button"
                        class="mm-text-button"
                        disabled={() => (deleting.get() ? true : undefined)}
                        onclick={() => void remove(current)}
                      >
                        {() => (deleting.get() ? "Taking it off…" : "Delete recipe")}
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>

              <MemoryThread recipeId={current.id} />
            </article>
          );
        }}
      </Render>
    </div>
  );
}
