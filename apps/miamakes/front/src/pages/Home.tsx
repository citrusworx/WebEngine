import { currentUser } from "../auth/session";
import { CATEGORIES } from "../categories";
import { LinkButton } from "../components/LinkButton";
import { Render } from "../render";

export function Home() {
  return (
    <div class="mm-page">
      <section class="mm-hero" surface="mm-photo-extra">
        <div class="mm-hero-copy">
          <p class="mm-eyebrow">Mia's kitchen</p>
          <h1 font="playfair-display">Recipes, and the memories behind them.</h1>
          <p class="mm-hero-lead">
            A shared recipe box for the people who cook together. Browse the shelves, add a dish,
            and leave the story that belongs beside it.
          </p>
          <div class="mm-hero-actions" row gap="snug">
            <LinkButton href="/recipes" label="Open the recipe box" />
            <Render>
              {() =>
                currentUser.get() ? null : (
                  <LinkButton href="/register" label="Make an account" tone="ghost" />
                )
              }
            </Render>
          </div>
        </div>
      </section>

      <section class="mm-section" stack gap="cozy">
        <div class="mm-section-heading">
          <p class="mm-eyebrow">The shelves</p>
          <h2 font="playfair-display">Find something to make</h2>
          <p>Three places to start. Every recipe lands on one of them.</p>
        </div>
        <div class="mm-grid mm-grid-shelves">
          {CATEGORIES.map((category) => (
            <a
              class="mm-shelf"
              href={`/recipes/category/${category.id}`}
              surface={category.surface}
            >
              <span class="mm-shelf-label">{category.label}</span>
              <span class="mm-shelf-blurb">{category.blurb}</span>
            </a>
          ))}
        </div>
      </section>

      <section class="mm-section" stack gap="cozy">
        <div class="mm-section-heading">
          <p class="mm-eyebrow">The point</p>
          <h2 font="playfair-display">Cook together, remember together</h2>
        </div>
        <div class="mm-grid mm-grid-steps">
          <article class="mm-how-card">
            <h3 font="playfair-display">Keep the recipe</h3>
            <p>Write down the dish the way it actually gets made, not the way a magazine would print it.</p>
          </article>
          <article class="mm-how-card">
            <h3 font="playfair-display">Share the shelf</h3>
            <p>Everyone who signs in can read the shared recipes. Drafts stay private until you publish them.</p>
          </article>
          <article class="mm-how-card">
            <h3 font="playfair-display">Leave the memory</h3>
            <p>The first cold night, the too-thick cinnamon rolls, the person who always asked for seconds.</p>
          </article>
        </div>
      </section>
    </div>
  );
}
