import { ActionButton, ActionLink } from "../components/ActionButton";

export function NotFound() {
  return (
    <div container narrow stack gap="1.5rem" paddingY="4rem">
      <header panel stack gap="1rem">
        <p>
          <span badge>404</span>
        </p>
        <h1>That route is not registered.</h1>
        <p fontSize="md" muted>
          SigRouter leaves unknown paths alone unless a <code>"*"</code> fallback is registered.
          This site registers one, so you are here.
        </p>
        <div row centered gap="0.75rem">
          <ActionButton href="/" label="Back home" />
          <ActionLink href="/learn" label="Read the guide" />
        </div>
      </header>
    </div>
  );
}
