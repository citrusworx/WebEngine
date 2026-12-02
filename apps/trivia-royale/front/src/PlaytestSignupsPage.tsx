import { bindList, Signal } from "@citrusworx/sigjs";

type Signup = {
  id: number | string;
  email: string;
  created_at: string;
};

type LoadStatus = "loading" | "ready" | "error";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSignup(value: unknown): value is Signup {
  return (
    isRecord(value) &&
    (typeof value.id === "number" || typeof value.id === "string") &&
    typeof value.email === "string" &&
    typeof value.created_at === "string"
  );
}

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

export function PlaytestSignupsPage() {
  document.title = "Founding Contender Waitlist | It's Not Trivial!";

  const signups = Signal<Signup[]>([]);
  const status = Signal<LoadStatus>("loading");
  const message = Signal("");
  let rowsHost!: HTMLTableSectionElement;

  void loadWaitlist();

  async function loadWaitlist() {
    status.set("loading");
    message.set("");

    try {
      const response = await fetch("/api/playtest-signups");

      if (!response.ok) {
        const detail =
          response.status === 401
            ? "Admin access is required."
            : `Request failed (${response.status}).`;
        throw new Error(detail);
      }

      const payload: unknown = await response.json();
      const rows =
        isRecord(payload) && Array.isArray(payload.signups)
          ? payload.signups.filter(isSignup)
          : [];

      signups.set(rows);
      status.set("ready");
    } catch (error) {
      status.set("error");
      message.set(
        error instanceof Error ? error.message : "Could not load the waitlist."
      );
    }
  }

  const countLabel = () => {
    const count = signups.get().length;
    return `${count} ${count === 1 ? "application" : "applications"}`;
  };

  const statusLabel = () => {
    if (status.get() === "loading") {
      return "Loading waitlist…";
    }
    if (status.get() === "error") {
      return message.get();
    }
    return signups.get().length === 0 ? "No applications yet." : countLabel();
  };

  return (
    <>
      <header>
        <div content paddingX="comfortable" paddingY="cozy">
          <div row space="between" gap="comfortable" wrap width="100%">
            <a href="/" nav-brand>
              <span fontSize="lg" fontWeight="700">It's Not Trivial!</span>
            </a>
            <div role="navigation" aria-label="Admin" row gap="cozy" wrap>
              <a href="/">Home</a>
            </div>
          </div>
        </div>
      </header>

      <main>
        <section paddingY="roomy" aria-labelledby="waitlist-title">
          <div container>
            <div section-header>
              <h1 id="waitlist-title" fontSize="xl">Founding Contender Waitlist</h1>
              <p>Current applications for the early Alpha.</p>
            </div>

            <div stack gap="comfortable">
              <div row space="between" gap="cozy" wrap>
                <p role="status" aria-live="polite">
                  {() => statusLabel()}
                </p>
                <button
                  type="button"
                  btn="outline"
                  onClick={() => {
                    void loadWaitlist();
                  }}
                  disabled={() => status.get() === "loading"}
                >
                  {() => (status.get() === "loading" ? "Refreshing…" : "Refresh")}
                </button>
              </div>

              <div
                table-scroll
                tabindex="0"
                role="region"
                aria-label="Founding Contender waitlist"
                hidden={() => status.get() !== "ready" || signups.get().length === 0}
              >
                <table table striped>
                  <caption>Founding Contender applications</caption>
                  <thead>
                    <tr>
                      <th>Email</th>
                      <th>Applied</th>
                    </tr>
                  </thead>
                  <tbody
                    ref={(element) => {
                      rowsHost = element as HTMLTableSectionElement;
                      bindList(
                        rowsHost,
                        signups,
                        (signup) => signup.id,
                        (item) => (
                          <tr>
                            <td>{() => item.get().email}</td>
                            <td>{() => formatDate(item.get().created_at)}</td>
                          </tr>
                        )
                      );
                    }}
                  />
                </table>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer paddingY="roomy">
        <div container>
          <p center>It's Not Trivial! by Winkles Interactive.</p>
        </div>
      </footer>
    </>
  );
}
