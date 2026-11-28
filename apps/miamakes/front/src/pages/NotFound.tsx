import { LinkButton } from "../components/LinkButton";

export function NotFound() {
  return (
    <div class="mm-page mm-gate">
      <p class="mm-eyebrow">404</p>
      <h1 font="playfair-display">That page isn't in the kitchen</h1>
      <p>The link may be old, or the recipe may have been taken off the shelf.</p>
      <div row gap="snug">
        <LinkButton href="/" label="Back home" />
        <LinkButton href="/recipes" label="Open the recipe box" tone="ghost" />
      </div>
    </div>
  );
}
