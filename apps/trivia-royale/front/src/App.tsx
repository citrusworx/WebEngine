import { Signal } from "@citrusworx/sigjs";
import { scrollToSection } from "./scroll";
import { SiteFooter, SiteHeader } from "./SiteChrome";

type PlaytestStatus = "idle" | "pending" | "success" | "error";

const PLAYTEST_ENDPOINT = `${
  import.meta.env.VITE_API_BASE?.trim().replace(/\/$/, "") ?? ""
}/api/playtest-signups`;
const PLAYTEST_SUCCESS =
  "You're on the list. We'll email you when the Alpha opens.";
const PLAYTEST_ERROR = "Could not submit your application. Please try again.";

const MODES = [
  {
    icon: "crown",
    keyword: "SURVIVAL",
    title: "Trivia! Royale",
    path: "The Sovereign's Path",
    surface: "tr-gold",
    copy:
      "40 contestants. One winner. One wrong answer and you're eliminated. Do you have the precision to be the last one standing?"
  },
  {
    icon: "compass",
    keyword: "ADVENTURE",
    title: "Trivia Quest",
    path: "The Explorer's Path",
    surface: "tr-card",
    copy:
      "Navigate a living 3D world. Roll the dice, conquer the biomes, and collect rare badges. A journey of discovery where every turn is a challenge."
  },
  {
    icon: "coins",
    keyword: "STRATEGY",
    title: "Trivia-naire",
    path: "The Gambler's Path",
    surface: "tr-card",
    copy:
      "The ultimate push-your-luck experience. Build your pot, feel the tension, and decide: do you Bank your winnings, or Risk it all for glory?"
  },
  {
    icon: "hand-fist",
    keyword: "VERSUS",
    title: "Head to Head",
    path: "The Challenger's Path",
    surface: "tr-card",
    copy:
      "Contenders face off directly. The current format is 1v1, with 2v2 and 3v3 planned. No field to hide in—just the other side of the podium."
  },
  {
    icon: "bolt",
    keyword: "REFLEX",
    title: "Fast Answer",
    path: "The Sprinter's Path",
    surface: "tr-card",
    copy:
      "Two separate variants, one pressure: speed. Race to 20 points, or hold the longest streak. The clock is the opponent."
  }
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function playtestErrorMessage(payload: unknown): string {
  if (!isRecord(payload)) {
    return PLAYTEST_ERROR;
  }

  if (Array.isArray(payload.issues) && payload.issues.length > 0) {
    const first = payload.issues[0];
    if (isRecord(first) && typeof first.message === "string" && first.message.trim()) {
      return first.message;
    }
  }

  if (typeof payload.error === "string" && payload.error.trim()) {
    return payload.error;
  }

  return PLAYTEST_ERROR;
}

export function App() {
  const playtestStatus = Signal<PlaytestStatus>("idle");
  const playtestMessage = Signal("");
  let playtestForm!: HTMLFormElement;

  async function submitPlaytest(event: Event) {
    event.preventDefault();

    if (playtestStatus.get() === "pending") {
      return;
    }

    const data = new FormData(playtestForm);
    const email = String(data.get("email") ?? "");

    playtestStatus.set("pending");
    playtestMessage.set("Submitting your application…");

    try {
      const response = await fetch(PLAYTEST_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const payload: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        playtestStatus.set("error");
        playtestMessage.set(playtestErrorMessage(payload));
        return;
      }

      playtestStatus.set("success");
      playtestMessage.set(PLAYTEST_SUCCESS);
      playtestForm.reset();
    } catch {
      playtestStatus.set("error");
      playtestMessage.set(PLAYTEST_ERROR);
    }
  }

  return (
    <>
      <SiteHeader />

      <main>
        <section hero aria-labelledby="hero-title">
          <div container>
            <span hero-eyebrow>
              <span badge>Founding Contender Recruitment</span>
            </span>
            <figure center width="44rem" rounded="lg">
              <img
                card-media
                keyart-wide
                src="/trivia-royale-keyart.jpg"
                alt="It's Not Trivial! crown and question mark key art"
              />
              <img
                card-media
                keyart-tall
                src="/trivia-royale-keyart-portrait.jpg"
                alt="It's Not Trivial! crown and question mark key art"
              />
            </figure>
            <h1 id="hero-title" hero-title fontSize="xxl">KNOWLEDGE IS YOUR WEAPON.</h1>
            <p hero-subtitle>40 Enter. 1 Remains. Welcome to the Ultimate Arena.</p>
            <div hero-actions>
              <button
                type="button"
                scale="lg"
                onClick={() => {
                  scrollToSection("apply");
                }}
              >
                Apply for Founding Contender Status
              </button>
              <a href="#trailer" center fontSize="lg">Watch the Trailer</a>
            </div>
          </div>
        </section>

        <section id="trailer" aria-labelledby="trailer-title" paddingY="roomy">
          <div container>
            <div surface="tr-stage" padding="comfortable" stack gap="comfortable">
              <div section-header>
                <h2 id="trailer-title">Watch the Trailer</h2>
                <p>Official trailer coming soon.</p>
              </div>
              <div center>
                <i icon="circle-play" lib="solid" iconSize="xxl"></i>
              </div>
            </div>
          </div>
        </section>

        <section id="code" aria-labelledby="philosophy-title" paddingY="roomy">
          <div container>
            <div section-header>
              <h2 id="philosophy-title">More Than a Quiz. A Pursuit of Mastery.</h2>
              <p>
                Trivia has always been a test of memory. We turned it into a sport.
                It's Not Trivial! isn't about who has the most facts—it's about who can
                use them under pressure. From the high-stakes survival of the Royale
                to the strategic journey of the Quest, the Arena is where knowledge
                meets nerves of steel.
              </p>
            </div>

            <div grid="2x1" gap="comfortable">
              <article card="feature" width="100%" surface="tr-card">
                <div card-header>
                  <i icon="brain" lib="solid" iconSize="lg"></i>
                  <div row><span badge>Traditional Trivia</span></div>
                  <h3>Knowledge → Score</h3>
                </div>
                <div card-body>
                  <p>Memory on a scoreboard. The question ends when the answer lands.</p>
                </div>
              </article>

              <article card="feature" width="100%" surface="tr-gold">
                <div card-header>
                  <i icon="crown" lib="solid" iconSize="lg"></i>
                  <div row><span badge>Trivia! Royale</span></div>
                  <h3>Knowledge → Survival → Prestige</h3>
                </div>
                <div card-body>
                  <p>
                    Every answer carries weight. Every round can end the run.
                    Every win builds a legacy.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section id="modes" aria-labelledby="modes-title" paddingY="roomy">
          <div container>
            <div section-header>
              <h2 id="modes-title">Choose Your Path.</h2>
              <p>
                Five ways to enter the Arena. One measure: how you perform when
                the pressure lands.
              </p>
            </div>

            <div grid="3x1" gap="comfortable">
              {MODES.map((mode) => (
                <article card="interactive" width="100%" surface={mode.surface}>
                  <div card-header>
                    <i icon={mode.icon} lib="solid" iconSize="lg"></i>
                    <div row><span badge>{mode.keyword}</span></div>
                    <h3>{mode.title}</h3>
                    <p><strong>{mode.path}</strong></p>
                  </div>
                  <div card-body>
                    <p>{mode.copy}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="rankings" aria-labelledby="rankings-title" paddingY="roomy">
          <div container>
            <div section-header>
              <h2 id="rankings-title">Earn Your Legacy.</h2>
              <p>
                In the Arena, prestige cannot be bought. Our Tokens are an
                earn-only currency, awarded only to those who conquer the ladders
                and dominate the tournaments. Climb the ranks, outlast your rivals,
                and achieve the ultimate title: The All Knower.
              </p>
            </div>

            <div stack gap="comfortable">
              <div grid="2x1" gap="comfortable">
                <article card="feature" width="100%" surface="tr-gold">
                  <div card-header>
                    <i icon="ranking-star" lib="solid" iconSize="xl"></i>
                    <div row><span badge>Rank</span></div>
                    <h3>The All Knower</h3>
                  </div>
                  <div card-body>
                    <p>
                      The ultimate title. Earned through the ladders, defended in
                      the tournaments, and carried into every Arena.
                    </p>
                  </div>
                </article>

                <article card="feature" width="100%" surface="tr-card">
                  <div card-header>
                    <i icon="coins" lib="solid" iconSize="xl"></i>
                    <div row><span badge>Token</span></div>
                    <h3>Earn-Only Currency</h3>
                  </div>
                  <div card-body>
                    <p>
                      Tokens cannot be bought. They are awarded only to those who
                      conquer the ladders and dominate the tournaments.
                    </p>
                  </div>
                </article>
              </div>

              <p center>
                <span badge>A meritocracy of the mind.</span>
              </p>
            </div>
          </div>
        </section>

        <section id="apply" aria-labelledby="apply-title" paddingY="roomy">
          <div container>
            <div surface="tr-signup" padding="comfortable" stack gap="comfortable">
              <div section-header>
                <h2 id="apply-title">Join the Founding Era.</h2>
                <p>
                  We are currently recruiting a select group of Founding
                  Contenders for our early Alpha phase. Help us define the rules,
                  establish the first legends, and carve your name into the history
                  of the Arena.
                </p>
              </div>

              <article card="feature" surface="tr-card">
                <div card-body>
                  <form
                    ref={(element) => {
                      playtestForm = element as HTMLFormElement;
                    }}
                    onSubmit={submitPlaytest}
                    aria-busy={() => (playtestStatus.get() === "pending" ? "true" : "false")}
                  >
                    <div stack gap="comfortable">
                      <div field stack padding="cozy">
                        <label field-label for="apply-email">Email address</label>
                        <input
                          id="apply-email"
                          input
                          type="email"
                          name="email"
                          autocomplete="email"
                          inputMode="email"
                          required
                          aria-describedby="apply-email-help apply-status"
                          aria-invalid={() => (playtestStatus.get() === "error" ? "true" : "false")}
                          onInput={() => {
                            const current = playtestStatus.get();
                            if (current === "error" || current === "success") {
                              playtestStatus.set("idle");
                              playtestMessage.set("");
                            }
                          }}
                        />
                        <small id="apply-email-help" field-help>
                          Founding Contender applications only. One email per person.
                        </small>
                      </div>

                      <div row centered>
                        <button
                          type="submit"
                          scale="lg"
                          full
                          disabled={() => playtestStatus.get() === "pending"}
                        >
                          {() =>
                            playtestStatus.get() === "pending"
                              ? "Submitting…"
                              : "Apply for Entry"
                          }
                        </button>
                      </div>
                    </div>
                  </form>

                  <div id="apply-status" role="status" aria-live="polite" aria-atomic="true">
                    <div
                      banner
                      banner-tone={() =>
                        playtestStatus.get() === "error"
                          ? "error"
                          : playtestStatus.get() === "success"
                            ? "success"
                            : "info"
                      }
                      hidden={() => playtestStatus.get() === "idle"}
                    >
                      <div banner-body>{() => playtestMessage.get()}</div>
                    </div>
                  </div>

                  <p center>
                    <small>Limited spots available for the first wave.</small>
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
