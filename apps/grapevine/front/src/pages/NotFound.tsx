import { ActionButton } from "../components/ActionButton";

export function NotFound() {
  return (
    <section paddingY="4rem">
      <div container narrow stack gap="1.5rem" centered>
        <p>
          <span badge>404</span>
        </p>
        <h1>This page is not on the vine.</h1>
        <p muted>
          The route did not match. Head back to the overview, the docs, or the walkthrough.
        </p>
        <div row centered gap="1rem" wrap>
          <ActionButton href="/" label="Overview" />
          <ActionButton href="/docs" label="Docs" size="sm" />
          <ActionButton href="/examples" label="Examples" size="sm" />
        </div>
      </div>
    </section>
  );
}
