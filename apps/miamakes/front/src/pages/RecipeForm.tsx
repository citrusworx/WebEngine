import { Signal } from "@citrusworx/sigjs";
import type { Visibility } from "@citrusworx/miamakes-shared";
import { uploadImage } from "../api/media";
import { createRecipe, getRecipeBySlug, updateRecipe, type RecipeInput } from "../api/recipes";
import { currentUser } from "../auth/session";
import { CATEGORIES } from "../categories";
import { LinkButton } from "../components/LinkButton";
import { RecipePreview } from "../components/RecipePreview";
import { mediaUrl } from "../lib/media";
import { Render } from "../render";
import { router } from "../router";
import type { Sig } from "../signal";

type Unit = "min" | "hr";

function toMinutes(amount: string, unit: Unit): number | null {
  if (!amount.trim()) {
    return 0;
  }
  const value = Number(amount);
  if (!Number.isFinite(value) || value < 0) {
    return null;
  }
  return Math.round(unit === "hr" ? value * 60 : value);
}

function fromMinutes(total: number): { amount: string; unit: Unit } {
  if (total >= 60 && total % 60 === 0) {
    return { amount: String(total / 60), unit: "hr" };
  }
  return { amount: total ? String(total) : "", unit: "min" };
}

function messageOf(reason: unknown, fallback: string): string {
  return reason instanceof Error ? reason.message : fallback;
}

/** Resize to max 1600px and encode JPEG so the upload stays small. */
async function prepareImage(file: File): Promise<{ dataUrl: string; base64: string }> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new Error("Canvas is unavailable");
  }

  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
  const base64 = dataUrl.split(",")[1];
  if (!base64) {
    throw new Error("Could not encode the image");
  }
  return { dataUrl, base64 };
}

function LineEditor(props: {
  legend: string;
  placeholder: string;
  items: string[];
  tick: Sig<number>;
  onEdit: () => void;
}) {
  return (
    <fieldset class="mm-fieldset">
      <legend>{props.legend}</legend>
      <div stack gap="snug">
        <Render>
          {() => {
            props.tick.get();
            return props.items.map((item, index) => (
              <div row gap="snug" class="mm-line-row">
                <input
                  type="text"
                  value={item}
                  placeholder={props.placeholder}
                  aria-label={`${props.legend} ${index + 1}`}
                  oninput={(event: Event) => {
                    props.items[index] = (event.currentTarget as HTMLInputElement).value;
                    props.onEdit();
                  }}
                />
                <button
                  type="button"
                  class="mm-text-button"
                  onclick={() => {
                    props.items.splice(index, 1);
                    if (props.items.length === 0) {
                      props.items.push("");
                    }
                    props.tick.set(props.tick.get() + 1);
                    props.onEdit();
                  }}
                >
                  Remove
                </button>
              </div>
            ));
          }}
        </Render>
        <button
          type="button"
          class="mm-text-button"
          onclick={() => {
            props.items.push("");
            props.tick.set(props.tick.get() + 1);
            props.onEdit();
          }}
        >
          Add {props.legend === "Ingredients" ? "ingredient" : "step"}
        </button>
      </div>
    </fieldset>
  );
}

export function RecipeForm(props: { slug?: string }) {
  const editing = Boolean(props.slug);
  const name = Signal("");
  const author = Signal("Mia");
  const description = Signal("");
  const nutrition = Signal("");
  const category = Signal("entrees");
  const visibility = Signal("shared");
  const beforeYouBegin = Signal("");
  const prepMinutes = Signal("0");
  const cookMinutes = Signal("0");
  const status = Signal(editing ? "Bringing the recipe in from the kitchen…" : "");
  const saving = Signal(false);
  const ready = Signal(!editing);
  const forbidden = Signal(false);
  const previewTick = Signal(0);
  const ingredientTick = Signal(0);
  const stepTick = Signal(0);
  const photoUrl = Signal<string | null>(null);
  const photoPreview = Signal("");
  const photoBase64 = Signal("");
  const photoBusy = Signal(false);
  const photoError = Signal("");
  const photoRemoved = Signal(false);
  const ingredients = [""];
  const steps = [""];

  let recipeId = "";
  let nameInput: HTMLInputElement | null = null;
  let authorInput: HTMLInputElement | null = null;
  let descriptionInput: HTMLTextAreaElement | null = null;
  let nutritionInput: HTMLTextAreaElement | null = null;
  let categoryInput: HTMLInputElement | null = null;
  let visibilityInput: HTMLSelectElement | null = null;
  let beforeInput: HTMLTextAreaElement | null = null;
  let prepInput: HTMLInputElement | null = null;
  let cookInput: HTMLInputElement | null = null;
  let prepUnit: HTMLSelectElement | null = null;
  let cookUnit: HTMLSelectElement | null = null;
  let photoInput: HTMLInputElement | null = null;

  function touch(): void {
    previewTick.set(previewTick.get() + 1);
  }

  function fill(recipe: {
    id: string;
    name: string;
    author: string;
    description: string;
    nutrition: string;
    category: string;
    visibility: Visibility;
    before_you_begin: string;
    prep_minutes: number;
    cook_minutes: number;
    ingredients: string[];
    steps: string[];
    photo_url: string | null;
  }): void {
    recipeId = recipe.id;
    name.set(recipe.name);
    author.set(recipe.author || "Mia");
    description.set(recipe.description);
    nutrition.set(recipe.nutrition);
    category.set(recipe.category || "entrees");
    visibility.set(recipe.visibility);
    beforeYouBegin.set(recipe.before_you_begin || "");
    photoUrl.set(recipe.photo_url);
    photoPreview.set("");
    photoBase64.set("");
    photoRemoved.set(false);
    photoError.set("");

    const prep = fromMinutes(recipe.prep_minutes);
    const cook = fromMinutes(recipe.cook_minutes);
    prepMinutes.set(String(recipe.prep_minutes));
    cookMinutes.set(String(recipe.cook_minutes));

    ingredients.splice(0, ingredients.length, ...(recipe.ingredients.length ? recipe.ingredients : [""]));
    steps.splice(0, steps.length, ...(recipe.steps.length ? recipe.steps : [""]));

    if (nameInput) nameInput.value = recipe.name;
    if (authorInput) authorInput.value = recipe.author || "Mia";
    if (descriptionInput) descriptionInput.value = recipe.description;
    if (nutritionInput) nutritionInput.value = recipe.nutrition;
    if (categoryInput) categoryInput.value = recipe.category || "entrees";
    if (visibilityInput) visibilityInput.value = recipe.visibility;
    if (beforeInput) beforeInput.value = recipe.before_you_begin || "";
    if (prepInput) prepInput.value = prep.amount;
    if (cookInput) cookInput.value = cook.amount;
    if (prepUnit) prepUnit.value = prep.unit;
    if (cookUnit) cookUnit.value = cook.unit;

    ingredientTick.set(ingredientTick.get() + 1);
    stepTick.set(stepTick.get() + 1);
    ready.set(true);
    status.set("");
    touch();
  }

  if (props.slug) {
    void getRecipeBySlug(props.slug)
      .then((recipe) => {
        const user = currentUser.get();
        if (!user || user.id !== recipe.owner_id) {
          forbidden.set(true);
          status.set("");
          return;
        }
        fill(recipe);
      })
      .catch((reason: unknown) => {
        status.set(messageOf(reason, "Could not open that recipe."));
      });
  }

  function readUnit(select: HTMLSelectElement | null): Unit {
    return select?.value === "hr" ? "hr" : "min";
  }

  async function choosePhoto(event: Event): Promise<void> {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = "";
    if (!file) {
      return;
    }
    if (!file.type.startsWith("image/")) {
      photoError.set("Choose an image file.");
      return;
    }

    photoBusy.set(true);
    photoError.set("");
    try {
      const prepared = await prepareImage(file);
      photoBase64.set(prepared.base64);
      photoPreview.set(prepared.dataUrl);
      photoRemoved.set(false);
    } catch {
      photoError.set("Could not read that image.");
    } finally {
      photoBusy.set(false);
    }
  }

  function removePhoto(): void {
    photoUrl.set(null);
    photoPreview.set("");
    photoBase64.set("");
    photoRemoved.set(true);
  }

  async function save(event: Event): Promise<void> {
    event.preventDefault();
    if (saving.get() || !ready.get() || forbidden.get()) {
      return;
    }

    const recipeName = (nameInput?.value ?? "").trim();
    if (!recipeName) {
      status.set("Give the recipe a name.");
      return;
    }

    const prep = toMinutes(prepInput?.value ?? "", readUnit(prepUnit));
    const cook = toMinutes(cookInput?.value ?? "", readUnit(cookUnit));
    if (prep === null || cook === null) {
      status.set("Times need to be numbers, like 15 min or 1 hr.");
      return;
    }

    saving.set(true);
    status.set("");
    try {
      let finalPhotoUrl = photoUrl.get();
      if (photoRemoved.get()) {
        finalPhotoUrl = null;
      }
      if (photoBase64.get()) {
        const uploaded = await uploadImage({
          data: photoBase64.get(),
          contentType: "image/jpeg",
        });
        finalPhotoUrl = uploaded.url;
      }

      const payload: RecipeInput = {
        name: recipeName,
        author: (authorInput?.value ?? "").trim(),
        description: (descriptionInput?.value ?? "").trim(),
        nutrition: (nutritionInput?.value ?? "").trim(),
        category: (categoryInput?.value ?? "").trim() || "entrees",
        before_you_begin: (beforeInput?.value ?? "").trim(),
        prep_minutes: prep,
        cook_minutes: cook,
        ingredients: ingredients.map((item) => item.trim()).filter(Boolean),
        steps: steps.map((item) => item.trim()).filter(Boolean),
        visibility: visibilityInput?.value === "private" ? "private" : "shared",
        photo_url: finalPhotoUrl,
      };

      const saved = recipeId
        ? await updateRecipe(recipeId, payload)
        : await createRecipe(payload);
      router.navigate(`/recipes/${saved.slug}`);
    } catch (reason) {
      status.set(messageOf(reason, "Could not save that recipe."));
      saving.set(false);
    }
  }

  return (
    <div class="mm-page">
      <header class="mm-page-head">
        <div class="mm-page-head-copy">
          <p class="mm-eyebrow">{editing ? "Edit" : "New"}</p>
          <h1 font="playfair-display">{editing ? "Edit recipe" : "Add a recipe"}</h1>
          <p>Basic notes, times, ingredients, and steps. The card on the right updates as you type.</p>
        </div>
      </header>

      <Render>
        {() => {
          if (forbidden.get()) {
            return (
              <section class="mm-gate" stack gap="cozy">
                <h2 font="playfair-display">Only the owner can edit this recipe</h2>
                <p>Ask whoever added it if you need a change, or add your own version.</p>
                <div row gap="snug">
                  <LinkButton href="/recipes" label="Back to recipes" />
                  <LinkButton href="/recipes/new" label="Add a recipe" tone="ghost" />
                </div>
              </section>
            );
          }

          if (editing && !ready.get()) {
            return (
              <p class="mm-note" role="status">
                {status.get() || "One moment…"}
              </p>
            );
          }

          return null;
        }}
      </Render>

      <form hidden={() => !ready.get() || forbidden.get()} onsubmit={(event: Event) => void save(event)}>
        <div class="mm-form-layout">
          <div class="mm-form-fields" stack gap="cozy">
            <fieldset class="mm-fieldset">
              <legend>Photo</legend>
              <div class="mm-photo-field" stack gap="snug">
                <Render>
                  {() => {
                    const preview = photoPreview.get() || mediaUrl(photoUrl.get());
                    return preview ? (
                      <div class="mm-photo-preview">
                        <img src={preview} alt="" />
                      </div>
                    ) : (
                      <p class="mm-note">
                        No photo yet. A good photo makes the card and the recipe page.
                      </p>
                    );
                  }}
                </Render>
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  ref={(node: HTMLInputElement) => {
                    photoInput = node;
                  }}
                  onchange={(event: Event) => void choosePhoto(event)}
                />
                <Render>
                  {() => {
                    const hasPhoto = Boolean(photoPreview.get() || photoUrl.get());
                    return (
                      <div row gap="snug">
                        <button
                          type="button"
                          surface="mm-purple"
                          scale="sm"
                          disabled={() => (photoBusy.get() ? true : undefined)}
                          onclick={() => photoInput?.click()}
                        >
                          {() => (photoBusy.get() ? "Preparing…" : "Choose photo")}
                        </button>
                        {hasPhoto ? (
                          <button type="button" class="mm-text-button" onclick={removePhoto}>
                            Remove photo
                          </button>
                        ) : null}
                      </div>
                    );
                  }}
                </Render>
                <Render>
                  {() =>
                    photoError.get() ? (
                      <p class="mm-error" role="alert">
                        {photoError.get()}
                      </p>
                    ) : null
                  }
                </Render>
              </div>
            </fieldset>

            <fieldset class="mm-fieldset">
              <legend>Basic</legend>
              <div stack gap="snug">
                <label class="mm-field">
                  <span>Name of recipe</span>
                  <input
                    type="text"
                    required
                    placeholder="Sunday cinnamon rolls"
                    ref={(node: HTMLInputElement) => {
                      nameInput = node;
                      node.value = name.get();
                    }}
                    oninput={(event: Event) => {
                      name.set((event.currentTarget as HTMLInputElement).value);
                    }}
                  />
                </label>
                <label class="mm-field">
                  <span>Author</span>
                  <input
                    type="text"
                    placeholder="Mia"
                    ref={(node: HTMLInputElement) => {
                      authorInput = node;
                      node.value = author.get();
                    }}
                    oninput={(event: Event) => {
                      author.set((event.currentTarget as HTMLInputElement).value);
                    }}
                  />
                </label>
                <label class="mm-field">
                  <span>Description</span>
                  <textarea
                    rows={4}
                    placeholder="What makes this one worth making?"
                    ref={(node: HTMLTextAreaElement) => {
                      descriptionInput = node;
                    }}
                    oninput={(event: Event) => {
                      description.set((event.currentTarget as HTMLTextAreaElement).value);
                    }}
                  ></textarea>
                </label>
                <label class="mm-field">
                  <span>Category</span>
                  <input
                    type="text"
                    placeholder="salads"
                    ref={(node: HTMLInputElement) => {
                      categoryInput = node;
                      node.setAttribute("list", "recipe-categories");
                      node.value = category.get();
                    }}
                    oninput={(event: Event) => {
                      category.set((event.currentTarget as HTMLInputElement).value);
                    }}
                  />
                  <datalist id="recipe-categories">
                    {CATEGORIES.map((shelf) => (
                      <option value={shelf.id}>{shelf.label}</option>
                    ))}
                  </datalist>
                </label>
                <label class="mm-field">
                  <span>Visibility</span>
                  <select
                    ref={(node: HTMLSelectElement) => {
                      visibilityInput = node;
                      node.value = visibility.get();
                    }}
                    onchange={(event: Event) => {
                      visibility.set((event.currentTarget as HTMLSelectElement).value);
                    }}
                  >
                    <option value="shared">Shared with everyone signed in</option>
                    <option value="private">Private to me</option>
                  </select>
                </label>
                <label class="mm-field">
                  <span>Before you begin</span>
                  <textarea
                    rows={3}
                    placeholder="What should be true before the first step?"
                    ref={(node: HTMLTextAreaElement) => {
                      beforeInput = node;
                      node.value = beforeYouBegin.get();
                    }}
                    oninput={(event: Event) => {
                      beforeYouBegin.set((event.currentTarget as HTMLTextAreaElement).value);
                    }}
                  ></textarea>
                </label>
                <label class="mm-field">
                  <span>Nutrition notes</span>
                  <textarea
                    rows={3}
                    placeholder="Optional. A sentence is plenty."
                    ref={(node: HTMLTextAreaElement) => {
                      nutritionInput = node;
                    }}
                    oninput={(event: Event) => {
                      nutrition.set((event.currentTarget as HTMLTextAreaElement).value);
                    }}
                  ></textarea>
                </label>
              </div>
            </fieldset>

            <fieldset class="mm-fieldset">
              <legend>Times</legend>
              <p class="mm-note">Prep is the getting-ready. Cook is the time on the heat.</p>
              <div row gap="cozy" class="mm-time-row">
                <label class="mm-field">
                  <span>Prep</span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    placeholder="20"
                    ref={(node: HTMLInputElement) => {
                      prepInput = node;
                    }}
                    oninput={(event: Event) => {
                      const minutes = toMinutes(
                        (event.currentTarget as HTMLInputElement).value,
                        readUnit(prepUnit),
                      );
                      prepMinutes.set(minutes === null ? "" : String(minutes));
                    }}
                  />
                </label>
                <label class="mm-field">
                  <span>Unit</span>
                  <select
                    ref={(node: HTMLSelectElement) => {
                      prepUnit = node;
                    }}
                    onchange={(event: Event) => {
                      const minutes = toMinutes(
                        prepInput?.value ?? "",
                        readUnit(event.currentTarget as HTMLSelectElement),
                      );
                      prepMinutes.set(minutes === null ? "" : String(minutes));
                    }}
                  >
                    <option value="min">min</option>
                    <option value="hr">hr</option>
                  </select>
                </label>
                <label class="mm-field">
                  <span>Cook</span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    placeholder="35"
                    ref={(node: HTMLInputElement) => {
                      cookInput = node;
                    }}
                    oninput={(event: Event) => {
                      const minutes = toMinutes(
                        (event.currentTarget as HTMLInputElement).value,
                        readUnit(cookUnit),
                      );
                      cookMinutes.set(minutes === null ? "" : String(minutes));
                    }}
                  />
                </label>
                <label class="mm-field">
                  <span>Unit</span>
                  <select
                    ref={(node: HTMLSelectElement) => {
                      cookUnit = node;
                    }}
                    onchange={(event: Event) => {
                      const minutes = toMinutes(
                        cookInput?.value ?? "",
                        readUnit(event.currentTarget as HTMLSelectElement),
                      );
                      cookMinutes.set(minutes === null ? "" : String(minutes));
                    }}
                  >
                    <option value="min">min</option>
                    <option value="hr">hr</option>
                  </select>
                </label>
              </div>
            </fieldset>

            <LineEditor
              legend="Ingredients"
              placeholder="1 cup flour"
              items={ingredients}
              tick={ingredientTick}
              onEdit={touch}
            />
            <LineEditor
              legend="Steps"
              placeholder="Stir until it smells right"
              items={steps}
              tick={stepTick}
              onEdit={touch}
            />

            <div row gap="snug" class="mm-form-actions">
              <button
                type="submit"
                surface="mm-coral"
                disabled={() => (saving.get() ? true : undefined)}
              >
                {() => (saving.get() ? "Saving…" : editing ? "Save changes" : "Save recipe")}
              </button>
              <LinkButton href="/recipes" label="Cancel" tone="ghost" />
            </div>
            <p class="mm-status" role="status">
              {() => status.get()}
            </p>
          </div>

          <RecipePreview
            name={name}
            author={author}
            description={description}
            nutrition={nutrition}
            category={category}
            visibility={visibility}
            beforeYouBegin={beforeYouBegin}
            prep={prepMinutes}
            cook={cookMinutes}
            ingredients={() => ingredients}
            steps={() => steps}
            tick={previewTick}
          />
        </div>
      </form>
    </div>
  );
}
