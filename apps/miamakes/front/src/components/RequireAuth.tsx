import { authReady, currentUser } from "../auth/session";
import { Render, type Renderable } from "../render";
import { LinkButton } from "./LinkButton";

export function RequireAuth(props: { children: () => Renderable }) {
  return (
    <Render>
      {() => {
        if (!authReady.get()) {
          return (
            <section class="mm-page">
              <p class="mm-note">Checking your session…</p>
            </section>
          );
        }

        if (!currentUser.get()) {
          return (
            <section class="mm-page mm-gate" stack gap="cozy">
              <h1 font="playfair-display">Sign in to open the recipe box</h1>
              <p>
                Recipes are shared between people. Sign in, or make an account, to browse the
                shelves and leave a memory.
              </p>
              <div row gap="snug">
                <LinkButton href="/login" label="Sign in" />
                <LinkButton href="/register" label="Make an account" tone="ghost" />
              </div>
            </section>
          );
        }

        return props.children();
      }}
    </Render>
  );
}
