import { authReady, currentUser, signOut } from "../auth/session";
import { currentPath, router } from "../router";
import { Render } from "../render";
import { LinkButton } from "./LinkButton";

function recipesCurrent(path: string): "page" | undefined {
  return path === "/recipes" || path.startsWith("/recipes/") ? "page" : undefined;
}

/**
 * Brand is the Home link; Recipes is the primary tab. Mobile hides this nav and
 * uses the bottom bar instead.
 */
export function Header() {
  return (
    <header class="mm-header">
      <div class="mm-header-inner">
        <a class="mm-brand" href="/">
          Mia Makes
        </a>
        <nav class="mm-nav" aria-label="Primary">
          <Render>
            {() => (
              <a href="/recipes" aria-current={recipesCurrent(currentPath.get())}>
                Recipes
              </a>
            )}
          </Render>
        </nav>
        <div class="mm-header-actions">
          <Render>
            {() => {
              if (!authReady.get()) {
                return null;
              }

              const user = currentUser.get();
              if (!user) {
                return (
                  <span class="mm-header-group">
                    <a class="mm-header-link" href="/login">
                      Sign in
                    </a>
                    <LinkButton href="/register" label="Join" size="sm" tone="ghost" />
                  </span>
                );
              }

              return (
                <span class="mm-header-group">
                  <span class="mm-header-user">{user.display_name}</span>
                  <button
                    type="button"
                    class="mm-header-link"
                    onclick={() => {
                      void signOut().finally(() => router.navigate("/"));
                    }}
                  >
                    Sign out
                  </button>
                </span>
              );
            }}
          </Render>
        </div>
      </div>
    </header>
  );
}
