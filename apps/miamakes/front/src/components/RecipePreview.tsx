import type { Sig } from "../signal";
import { formatPair } from "../format";
import { Render } from "../render";

export type PreviewDraft = {
  name: Sig<string>;
  author: Sig<string>;
  description: Sig<string>;
  nutrition: Sig<string>;
  category: Sig<string>;
  visibility: Sig<string>;
  beforeYouBegin: Sig<string>;
  prep: Sig<string>;
  cook: Sig<string>;
  ingredients: () => string[];
  steps: () => string[];
  tick: Sig<number>;
};

function lines(read: () => string[], tick: Sig<number>, ordered: boolean) {
  return (
    <Render>
      {() => {
        tick.get();
        const items = read()
          .map((item) => item.trim())
          .filter(Boolean);
        if (items.length === 0) {
          return <p class="mm-note">Add a line and it will show up here.</p>;
        }
        if (ordered) {
          return (
            <ol>
              {items.map((item) => (
                <li>{item}</li>
              ))}
            </ol>
          );
        }
        return (
          <ul>
            {items.map((item) => (
              <li>{item}</li>
            ))}
          </ul>
        );
      }}
    </Render>
  );
}

export function RecipePreview(props: PreviewDraft) {
  return (
    <aside class="mm-preview" aria-label="Live recipe preview">
      <div class="mm-preview-head">
        <p class="mm-eyebrow">Live preview</p>
        <h2>{() => props.name.get().trim() || "Your recipe"}</h2>
        <p class="mm-preview-by">
          {() => props.author.get().trim() || "Mia"} ·{" "}
          {() => props.category.get().trim() || "entrees"}
        </p>
        <div class="mm-badge-line">
          <Render>
            {() =>
              props.visibility.get() === "private" ? (
                <span class="mm-badge">Private</span>
              ) : (
                <span class="mm-badge mm-badge-shared">Shared</span>
              )
            }
          </Render>
        </div>
      </div>
      <div class="mm-preview-body">
        <p>{() => props.description.get().trim() || "A short note about the dish will land here."}</p>
        <p class="mm-preview-note">
          {() => props.beforeYouBegin.get().trim() || "Before-you-begin notes show up here."}
        </p>
        <p class="mm-note">
          {() => props.nutrition.get().trim() || "Nutrition notes are optional."}
        </p>
        <p>{() => formatPair(Number(props.prep.get()) || 0, Number(props.cook.get()) || 0)}</p>
        <div class="mm-preview-lists">
          <h3>Ingredients</h3>
          {lines(props.ingredients, props.tick, false)}
          <h3>Steps</h3>
          {lines(props.steps, props.tick, true)}
        </div>
      </div>
    </aside>
  );
}
