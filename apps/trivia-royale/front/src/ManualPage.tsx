import { SiteFooter, SiteHeader } from "./SiteChrome";

type Status = "decided" | "provisional" | "open";

type ManualSection = {
  heading: string;
  status?: Status;
  paragraphs?: readonly string[];
  bullets?: readonly string[];
  modes?: readonly {
    title: string;
    keyword?: string;
    label?: string;
    path?: string;
    pitch: string;
    settled: string;
    provisional: string;
  }[];
};

const STATUS_LABEL: Record<Status, string> = {
  decided: "Decided",
  provisional: "Provisional",
  open: "Open"
};

const SECTIONS: readonly ManualSection[] = [
  {
    heading: "About this manual",
    paragraphs: [
      "This is the player handbook for It's Not Trivial! — what the game is, what the modes ask of you, and how prestige works in the Arena.",
      "It is written during the Alpha phase. Some sections describe rules that are settled; others describe intent that is still being designed. Every section carries a status."
    ],
    bullets: [
      "Decided — settled, and safe to rely on.",
      "Provisional — designed, but numbers, timings, and edge cases may change.",
      "Open — not yet specified. The manual will grow here."
    ]
  },
  {
    heading: "What this game is",
    status: "decided",
    paragraphs: [
      "It's Not Trivial! is a competitive trivia game built as a sport rather than a quiz. Trivia has always been a test of memory. We turned it into a sport.",
      "Traditional trivia measures whether you know a fact. This game measures what you can do with the fact when the pressure lands, and it does that in five distinct modes rather than one. Each mode has its own way of turning knowledge into a result, and its own path through the ranks."
    ]
  },
  {
    heading: "The vocabulary",
    status: "decided",
    bullets: [
      "The Arena — the game as a whole, and the place all five modes live in.",
      "Contender — a player. Everyone enters as one.",
      "Mode — one of the five ways to play: Royale, Quest, -naire, Head to Head, or Fast Answer.",
      "Path — the progression identity attached to a mode.",
      "Run — a single attempt at a mode.",
      "Token — the earn-only currency. It can never be purchased.",
      "Rank — standing earned through ladders and tournaments."
    ]
  },
  {
    heading: "The modes",
    status: "decided",
    paragraphs: [
      "Five ways to enter the Arena. One measure: how you perform when the pressure lands. You are not choosing a difficulty. You are choosing what kind of competitor you are."
    ],
    modes: [
      {
        title: "Trivia! Royale",
        keyword: "Survival",
        path: "The Sovereign's Path",
        pitch:
          "40 contestants. One winner. One wrong answer and you're eliminated. Do you have the precision to be the last one standing?",
        settled: "A large field enters, elimination is sudden, and one Contender wins.",
        provisional:
          "Field size beyond the standard 40, round structure, question timing, and whether elimination applies to every question or to designated rounds."
      },
      {
        title: "Trivia Quest",
        keyword: "Adventure",
        path: "The Explorer's Path",
        pitch:
          "Navigate a living 3D world. Roll the dice, conquer the biomes, and collect rare badges. A journey of discovery where every turn is a challenge.",
        settled: "A 3D world, dice-driven movement, biomes to clear, and collectible badges.",
        provisional:
          "World size, the number of biomes, how badges are earned versus found, and whether progress carries across runs."
      },
      {
        title: "Trivia-naire",
        keyword: "Strategy",
        path: "The Gambler's Path",
        pitch:
          "The ultimate push-your-luck experience. Build your pot, feel the tension, and decide: do you Bank your winnings, or Risk it all for glory?",
        settled: "A pot that grows through correct answers, and a Bank-or-Risk decision point.",
        provisional:
          "How the pot is valued, how much Risk commits, what a wrong answer costs, and whether opponents can affect your pot."
      },
      {
        title: "Head to Head",
        keyword: "VERSUS",
        label: "Provisional",
        path: "The Challenger's Path",
        pitch:
          "Contenders face off directly instead of entering a field. The current format is 1v1, with 2v2 and 3v3 planned.",
        settled: "1v1 is the current format, and 2v2 and 3v3 are the planned team sizes.",
        provisional:
          "Match length, question counts, whether teammates answer in turn or simultaneously, and how a winner is decided when a team is split."
      },
      {
        title: "Fast Answer",
        keyword: "REFLEX",
        label: "Provisional",
        path: "The Sprinter's Path",
        pitch:
          "A speed mode. It is not about surviving the longest — it is about how fast you get where you are going. It runs in two separate variants.",
        settled: "Two distinct variants — a race to 20 points, and a longest-streak run.",
        provisional:
          "The time allowed per question, how a streak breaks, and whether the two variants share scoring and ranks or are tracked separately."
      }
    ]
  },
  {
    heading: "How a match runs",
    status: "provisional",
    bullets: [
      "Enter — you join a field of Contenders in one mode.",
      "Answer — questions arrive and you respond under time pressure.",
      "Resolve — the mode applies its own consequence: elimination in Royale, movement and badges in Quest, accumulation or loss in -naire.",
      "Survive or bank — depending on the mode, you keep going or take what you have.",
      "Rank — the result feeds your standing."
    ],
    paragraphs: [
      "Turn order, per-question time limits, question sourcing and difficulty bands, reconnect and disconnection handling, tie-breaks, and matchmaking are not yet specified. They will be settled before Alpha play begins."
    ]
  },
  {
    heading: "Prestige, Tokens, and rank",
    status: "decided",
    paragraphs: [
      "In the Arena, prestige cannot be bought. Tokens are an earn-only currency, awarded only to those who conquer the ladders and dominate the tournaments.",
      "Two rules define the economy. Tokens are earned, never purchased — there is no path to Tokens that involves money, and this is the point of the system rather than a temporary policy. Rank is defended, not held — standing comes from the ladders and the tournaments, and it can be lost as well as won.",
      "The All Knower is the summit title: earned through the ladders, defended in the tournaments, and carried into every Arena.",
      "Token award rates, rank tiers and thresholds, season length, and decay rules are still being tuned."
    ]
  },
  {
    heading: "The Founding Contender program",
    status: "decided",
    paragraphs: [
      "We are currently recruiting a select group of Founding Contenders for our early Alpha phase. They help define the rules, establish the first legends, and carve their names into the history of the Arena.",
      "Founding Contenders are the first wave of players. They are not customers, and they are not testers in the ordinary sense — they are the people who help settle the rules that everyone after them will play by.",
      "To apply, submit your email address through the recruitment form on the site. One email per person, and limited spots are available in the first wave.",
      "Submitting your email does not guarantee an invitation, and it does not grant access to the Alpha. It puts you in line to be considered. Selection criteria, wave size, invitation timing, and what Founding Contenders receive are not yet settled."
    ]
  },
  {
    heading: "Where you can play",
    status: "provisional",
    paragraphs: [
      "Coming soon to mobile, PC, and the living room table.",
      "Store listings, system requirements, cross-play between platforms, and whether accounts are shared across devices are not yet published. No public release date is set."
    ]
  },
  {
    heading: "Alpha reality check",
    status: "decided",
    paragraphs: [
      "It's Not Trivial! is in an early Alpha phase. Modes, features, schedules, and availability may change, be delayed, or be withdrawn. The game described in this manual is the design target; the Alpha is how that target gets tested.",
      "Rules here may be wrong by the time you play. Where a section says provisional, expect it to move. This manual is also not a contract — the Terms of Use govern your use of the site and the waitlist."
    ]
  },
  {
    heading: "What this manual does not cover yet",
    status: "open",
    bullets: [
      "Matchmaking and field composition",
      "Fair play, cheating, and account enforcement",
      "Customer support and appeals",
      "Accessibility features and options",
      "Parental controls and age gating",
      "Refunds and purchases — noting that Tokens specifically cannot be bought",
      "Localisation"
    ]
  }
];

export function ManualPage() {
  document.title = "Player Manual | It's Not Trivial!";

  return (
    <>
      <SiteHeader />
      <main>
        <div paddingY="roomy">
          <div container narrow>
            <div section-header>
              <h1 fontSize="xl">Player Manual</h1>
              <p>Alpha preview. Last updated December 1, 2026.</p>
              <p>
                <em>Knowledge is your weapon. 40 Enter. 1 Remains.</em>
              </p>
            </div>

            <article card="feature" width="100%">
              <div card-body>
                <div stack gap="comfortable">
                  {SECTIONS.map((section) => (
                    <div manual-section stack gap="cozy">
                      <div row gap="cozy" wrap>
                        <h2 fontSize="lg">{section.heading}</h2>
                        {section.status ? (
                          <span badge>{STATUS_LABEL[section.status]}</span>
                        ) : null}
                      </div>

                      {section.paragraphs?.map((paragraph) => (
                        <p>{paragraph}</p>
                      ))}

                      {section.bullets ? (
                        <ul>
                          {section.bullets.map((item) => (
                            <li>{item}</li>
                          ))}
                        </ul>
                      ) : null}

                      {section.modes?.map((mode) => (
                        <div mode-block stack gap="cozy" padding="cozy">
                          <h3>{mode.title}</h3>
                          <div row gap="cozy" wrap>
                            <span badge>{mode.keyword ?? "Open"}</span>
                            {mode.label ? <span badge>{mode.label}</span> : null}
                            {mode.path ? <strong>{mode.path}</strong> : null}
                          </div>
                          <p>{mode.pitch}</p>
                          <p>
                            <strong>Settled:</strong> {mode.settled}
                          </p>
                          <p>
                            <strong>Still in motion:</strong> {mode.provisional}
                          </p>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </article>

            <p center>
              <small>
                It's Not Trivial! is in an early Alpha phase. This manual describes that design
                target, not shipped behaviour.
              </small>
            </p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
