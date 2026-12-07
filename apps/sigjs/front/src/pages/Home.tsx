import { ActionButton, ActionLink } from "../components/ActionButton";
import { CodeBlock } from "../components/CodeBlock";
import { Section } from "../components/Section";
import { heroCode } from "../content";
import { version } from "virtual:site-version";
import { CounterDemo } from "../demos/CounterDemo";

const features = [
  {
    kicker: "01",
    title: "Signals hold the value",
    body: "A signal is a value plus a subscriber set. get reads it. set replaces it and notifies every subscriber. No proxies, no equality checks, no hidden state.",
    href: "/learn/signals",
    link: "Signal and memo"
  },
  {
    kicker: "02",
    title: "JSX builds once",
    body: "A tag becomes a real DOM node. A component runs once. Function children update text; function props update one attribute. Nothing re-renders the tree.",
    href: "/learn/templating",
    link: "JSX and children"
  },
  {
    kicker: "03",
    title: "Effects write the rest",
    body: "Use an effect for lists, visibility, timers, and fetch. It runs now, tracks the signals it reads, and returns a cleanup for the next run.",
    href: "/learn/effects",
    link: "Effects and cleanup"
  },
  {
    kicker: "04",
    title: "Routes swap one region",
    body: "SigRouter intercepts in-app links and replaces one container. Register factories, not prebuilt nodes, so each visit gets fresh effects.",
    href: "/learn/router",
    link: "SigRouter"
  }
];

export function Home() {
  return (
    <>
      <section hero>
        <div container narrow stack gap="1.5rem" centered>
          <p hero-eyebrow>
            <span badge>Stable 1.0 · v{version}</span>
          </p>
          <h1 hero-title>
            Update the node.
            <br />
            Not the page.
          </h1>
          <p hero-subtitle>
            Sig.js is a small reactive DOM runtime for the WebEngine. Signals hold the values. JSX
            builds the page once. Effects write only the nodes that change.
          </p>
          <div hero-actions>
            <ActionButton href="/learn" label="Read the guide" />
            <ActionLink href="/examples" label="See it running" />
          </div>
          <div hero-meta>
            <CodeBlock code={heroCode} />
          </div>
        </div>
      </section>

      <Section
        eyebrow="The runtime"
        title="Four primitives. No virtual DOM."
        lead="Sig does not ship components, widgets, server rendering, or a form library. It supplies the smallest reactive layer a mostly static page needs."
      >
        <div grid="2x2" gap="1.25rem">
          {features.map((feature) => (
            <article panel stack gap="0.75rem">
              <p>
                <span badge>{feature.kicker}</span>
              </p>
              <h3>{feature.title}</h3>
              <p>{feature.body}</p>
              <a href={feature.href} fontWeight="600">
                {feature.link} →
              </a>
            </article>
          ))}
        </div>
      </Section>

      <Section
        surface="surface"
        eyebrow="Live"
        title="The page is built once. The value is not."
        lead="This counter is the whole pattern: one signal, one function child, and two ordinary buttons."
      >
        <div grid="2x1" gap="2rem">
          <div stack gap="1rem">
            <h3>Only the text node subscribes</h3>
            <p>
              The panel, the heading, and the buttons are created once. When the count changes,
              Sig writes the text inside <code>output</code>. There is no component re-render and
              no diff.
            </p>
            <ul stack gap="0.5rem">
              <li>
                <code>Signal(0)</code> is a factory, not a class.
              </li>
              <li>
                <code>{"{() => String(count.get())}"}</code> is live text.
              </li>
              <li>
                <code>{"{count.get()}"}</code> would freeze the first value forever.
              </li>
              <li>
                <code>onClick</code> is a browser listener, not a reactive getter.
              </li>
            </ul>
            <div row centered gap="0.75rem">
              <ActionButton href="/learn/signals" label="How signals work" size="sm" />
              <ActionLink href="/reference" label="API reference" />
            </div>
          </div>
          <CounterDemo />
        </div>
      </Section>

      <Section
        eyebrow="On this site"
        title="Juice in the front. Seltzer and Nectarine behind."
        lead="The site is also the integration check. The page shell and theme are Juice. The values and routes are Sig. The examples arrive over Seltzer from a Nectarine resource."
      >
        <div grid="3x1" gap="1.25rem">
          <article panel stack gap="0.75rem">
            <p>
              <span badge>Front</span>
            </p>
            <h3>Juice + Sig</h3>
            <p>
              Juice attributes carry layout and theme identity. Sig creates the DOM nodes and
              supplies the reactive values.
            </p>
          </article>
          <article panel stack gap="0.75rem">
            <p>
              <span badge>Back</span>
            </p>
            <h3>Seltzer + Nectarine</h3>
            <p>
              Seltzer owns the HTTP surface. Nectarine owns the example resource, its schema, and
              its named queries.
            </p>
          </article>
          <article panel stack gap="0.75rem">
            <p>
              <span badge>Theme</span>
            </p>
            <h3>App-owned identity</h3>
            <p>
              Paper surfaces, indigo controls, and dark code panels come from the generated Sig.js
              theme, not from one-off CSS.
            </p>
          </article>
        </div>
      </Section>

      <section cta>
        <div container narrow centered stack gap="1.25rem">
          <p>
            <span badge>Start here</span>
          </p>
          <h2>Build the first page.</h2>
          <p fontSize="md">
            Install the package, point JSX at Sig, and mount one component. The guide takes it from
            there.
          </p>
          <div row centered gap="1rem">
            <ActionButton href="/learn" label="Read the guide" />
            <ActionLink href="/reference" label="Read the API" />
          </div>
        </div>
      </section>
    </>
  );
}
