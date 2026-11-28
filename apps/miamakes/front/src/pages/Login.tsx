import { Signal } from "@citrusworx/sigjs";
import { currentUser, signIn } from "../auth/session";
import { Render } from "../render";
import { router } from "../router";

export function Login() {
  const status = Signal("");
  const pending = Signal(false);

  let emailInput: HTMLInputElement | null = null;
  let passwordInput: HTMLInputElement | null = null;

  async function submit(event: Event): Promise<void> {
    event.preventDefault();
    if (pending.get()) {
      return;
    }

    const email = (emailInput?.value ?? "").trim();
    const password = passwordInput?.value ?? "";
    if (!email || !password) {
      status.set("Email and password are both required.");
      return;
    }

    pending.set(true);
    status.set("");
    try {
      await signIn({ email, password });
      router.navigate("/recipes");
    } catch (reason) {
      status.set(reason instanceof Error ? reason.message : "Could not sign in.");
      pending.set(false);
    }
  }

  return (
    <div class="mm-page mm-auth">
      <section class="mm-auth-card" stack gap="cozy">
        <p class="mm-eyebrow">Welcome back</p>
        <h1 font="playfair-display">Sign in</h1>
        <p>Recipes and memories are shared with the people who have an account.</p>

        <Render>
          {() => {
            const user = currentUser.get();
            return user ? (
              <p class="mm-note">
                You are signed in as {user.display_name}. <a href="/recipes">Open the recipe box</a>.
              </p>
            ) : null;
          }}
        </Render>

        <form stack gap="snug" onsubmit={(event: Event) => void submit(event)}>
          <label class="mm-field">
            <span>Email</span>
            <input
              type="email"
              required
              autocomplete="username"
              placeholder="mia@example.com"
              ref={(node: HTMLInputElement) => {
                emailInput = node;
              }}
            />
          </label>
          <label class="mm-field">
            <span>Password</span>
            <input
              type="password"
              required
              autocomplete="current-password"
              ref={(node: HTMLInputElement) => {
                passwordInput = node;
              }}
            />
          </label>
          <div row gap="snug" class="mm-form-actions">
            <button
              type="submit"
              surface="mm-purple"
              disabled={() => (pending.get() ? true : undefined)}
            >
              {() => (pending.get() ? "Signing in…" : "Sign in")}
            </button>
          </div>
        </form>

        <p class="mm-note">
          New here? <a href="/register">Make an account</a>.
        </p>

        <Render>
          {() => (status.get() ? <p class="mm-error" role="alert">{status.get()}</p> : null)}
        </Render>
      </section>
    </div>
  );
}
