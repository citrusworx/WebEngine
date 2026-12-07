import { ActionButton } from "../components/ActionButton";

export function NotFound() {
  return (
    <section paddingY="4rem">
      <div container narrow stack gap="1.5rem" centered>
        <p><span badge>404</span></p>
        <h1>This route is not on tap.</h1>
        <p muted>The page was not found. Head back to the overview, docs, or examples.</p>
        <div row centered gap="1rem" wrap>
          <ActionButton href="/" label="Overview" />
          <ActionButton href="/docs" label="Docs" size="sm" />
          <ActionButton href="/examples" label="Examples" size="sm" />
        </div>
      </div>
    </section>
  );
}
