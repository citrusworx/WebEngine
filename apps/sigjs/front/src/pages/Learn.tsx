import { ActionButton, ActionLink } from "../components/ActionButton";
import { CodeBlock } from "../components/CodeBlock";
import { CopyButton } from "../components/CopyButton";
import { DocPage } from "../components/DocPage";
import { PageIntro } from "../components/PageIntro";
import { compilerCode, installCode, mountCode } from "../content";

const lessons = [
  {
    href: "/learn/signals",
    title: "Signals",
    body: "A value, a get, a set, and a subscriber set. The whole state model fits on one screen."
  },
  {
    href: "/learn/templating",
    title: "Templating",
    body: "JSX is a DOM factory. Learn which children update, which props stay live, and how lists work."
  },
  {
    href: "/learn/effects",
    title: "Effects",
    body: "Run now, track reads, return cleanup. Use effects for structure, timers, and fetch."
  },
  {
    href: "/learn/router",
    title: "Router",
    body: "Exact paths, :params, and a \"*\" fallback. One container swaps; cleanup runs on leave."
  }
];

export function Learn() {
  return (
    <DocPage>
      <PageIntro
        eyebrow="Learn"
        title="The whole library, in four ideas."
        lead="Sig.js is deliberately small. If you know how signals subscribe, how JSX children behave, and when an effect cleans up, you know the library."
      >
        <div row centered gap="0.75rem">
          <ActionButton href="/learn/signals" label="Start with signals" />
          <ActionLink href="/reference" label="API reference" />
        </div>
      </PageIntro>

      <section panel stack gap="1rem">
        <h2>Four lessons</h2>
        <div grid="2x2" gap="1.25rem">
          {lessons.map((lesson) => (
            <a panel href={lesson.href} stack gap="0.75rem">
              <h3>{lesson.title}</h3>
              <p>{lesson.body}</p>
              <span fontWeight="600">Open lesson →</span>
            </a>
          ))}
        </div>
      </section>

      <section panel stack gap="1rem">
        <h2>Install</h2>
        <p>
          Use the package manager the project already uses. In this monorepo the workspace package
          is already linked.
        </p>
        <div
          row
          gap="1rem"
          space="between"
          padding="1rem"
          surfaceTone="muted"
          rounded="md"
        >
          <code>{installCode}</code>
          <CopyButton text={installCode} />
        </div>
        <p>
          Point JSX at the Sig runtime. Vite reads the same settings from{" "}
          <code>esbuild.jsxImportSource</code> when a full TypeScript emit is not involved.
        </p>
        <CodeBlock code={compilerCode} label="tsconfig.json" language="json" />
      </section>

      <section panel stack gap="1rem">
        <h2>Mount one page</h2>
        <p>
          Juice owns the stylesheet and the theme. Sig owns the mount and the values. Keep the page
          shell outside the router target if it should survive navigation.
        </p>
        <CodeBlock code={mountCode} label="main.tsx" language="tsx" />
      </section>

      <section panel stack gap="1rem">
        <h2>The short version</h2>
        <ol stack gap="0.75rem">
          <li>
            <code>Signal(value)</code> holds a value. <code>get()</code> reads it.{" "}
            <code>set(next)</code> replaces it and notifies, even when the value is equal.
          </li>
          <li>
            <code>memo(fn)</code> caches a derived value. Do not copy one signal into another with
            an effect.
          </li>
          <li>
            <code>effect(fn)</code> runs now, tracks the signals <code>fn</code> reads, and returns
            an optional cleanup.
          </li>
          <li>
            JSX creates real DOM. A function child is text only. Use an effect or{" "}
            <code>replaceChildren</code> for structure.
          </li>
          <li>
            <code>mount(node, target)</code> disposes the target's children, then inserts the tree.
            The router does the same on every visit.
          </li>
        </ol>
      </section>

      <section panel stack gap="1rem">
        <h2>What is not in the box</h2>
        <ul stack gap="0.5rem">
          <li>
            No virtual DOM, <code>{"<For>"}</code>, or <code>{"<Show>"}</code>.
          </li>
          <li>No server rendering or hydration. Sig is client DOM only.</li>
          <li>
            No <code>useState</code>, hooks, or two-way inputs.
          </li>
          <li>No form library. Read the event and write the signal.</li>
          <li>No error boundaries or DevTools.</li>
        </ul>
        <p fontSize="sm" muted>
          <code>bindList</code> and <code>ListItem</code> are exported but experimental. Everything
          else on the main entry is stable.
        </p>
      </section>
    </DocPage>
  );
}
