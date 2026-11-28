import { Signal } from "@citrusworx/sigjs";
import { currentUser, signUp } from "../auth/session";
import { Render } from "../render";
import { router } from "../router";

export function Register() {
  const status = Signal("");
  const pending = Signal(false);

  let nameInput: HTMLInputElement | null = null;
  let emailInput: HTMLInputElement | null = null;
  let passwordInput: HTMLInputElement | null = null;
  let inviteInput: HTMLInputElement | null = null;

  async function submit(event: Event): Promise<void> {
    event.preventDefault();
    if (pending.get()) {
      return;
    }

    const displayName = (nameInput?.value ?? "").trim();
    const email = (emailInput?.value ?? "").trim();
    const password = passwordInput?.value ?? "";
    const invite = (inviteInput?.value ?? "").trim();
    if (!displayName || !email || !password) {
      status.set("Name, email, and password are all required.");
      return;
    }

    pending.set(true);
    status.set("");
    try {
      await signUp({
        display_name: displayName,
        email,
        password,
        ...(invite ? { invite_code: invite } : {}),
      });
      router.navigate("/recipes");
    } catch (reason) {
      status.set(reason instanceof Error ? reason.message : "Could not make that account.");
      pending.set(false);
    }
  }

  return (
    <div class="mm-page mm-auth">
      <section class="mm-auth-card" stack gap="cozy">
        <p class="mm-eyebrow">Join the kitchen</p>
        <h1 font="playfair-display">Make an account</h1>
        <p>Everyone who signs in can read the shared recipes and leave a memory.</p>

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
            <span>Name</span>
            <input
              type="text"
              required
              autocomplete="name"
              placeholder="Mia"
              ref={(node: HTMLInputElement) => {
                nameInput = node;
              }}
            />
          </label>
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
              autocomplete="new-password"
              minlength={10}
              ref={(node: HTMLInputElement) => {
                passwordInput = node;
              }}
            />
            <span class="mm-field-hint">At least 10 characters.</span>
          </label>
          <label class="mm-field">
            <span>Invite code</span>
            <input
              type="text"
              autocomplete="off"
              placeholder="Ask Mia for the code"
              ref={(node: HTMLInputElement) => {
                inviteInput = node;
              }}
            />
            <span class="mm-field-hint">Only needed when the kitchen is invite-only.</span>
          </label>
          <div row gap="snug" class="mm-form-actions">
            <button
              type="submit"
              surface="mm-purple"
              disabled={() => (pending.get() ? true : undefined)}
            >
              {() => (pending.get() ? "Making your account…" : "Make an account")}
            </button>
          </div>
        </form>

        <p class="mm-note">
          Already have one? <a href="/login">Sign in</a>.
        </p>

        <Render>
          {() => (status.get() ? <p class="mm-error" role="alert">{status.get()}</p> : null)}
        </Render>
      </section>
    </div>
  );
}
