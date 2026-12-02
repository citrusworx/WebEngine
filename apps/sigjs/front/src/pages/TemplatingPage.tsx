import { ActionButton, ActionLink } from "../components/ActionButton";
import { CodeBlock } from "../components/CodeBlock";
import { DocPage } from "../components/DocPage";
import { PageIntro } from "../components/PageIntro";
import { jsxCode, listCode } from "../content";
import { DisclosureDemo } from "../demos/DisclosureDemo";
import { GreetingDemo } from "../demos/GreetingDemo";

export function TemplatingPage() {
  return (
    <DocPage>
      <PageIntro
        eyebrow="Lesson 2"
        title="JSX builds the page once."
        lead="A tag becomes a real DOM node. A component runs once and returns a node. Updates happen only where you pass a function that reads a signal."
      >
        <div row centered gap="0.75rem">
          <ActionButton href="/learn/effects" label="Next: effects" />
          <ActionLink href="/reference" label="JSX types" />
        </div>
      </PageIntro>

      <section panel stack gap="1rem">
        <h2>Components are functions, not renderers</h2>
        <CodeBlock code={jsxCode} label="card.tsx" language="tsx" />
        <p>
          <code>Card</code> runs once per mount. It does not re-run when a signal changes. Read
          signals in a child function or an effect inside the component, not in values captured
          once.
        </p>
      </section>

      <section panel stack gap="1rem">
        <h2>Children</h2>
        <ul stack gap="0.5rem">
          <li>String or number: a text node.</li>
          <li>
            <code>null</code> or <code>undefined</code>: omitted.
          </li>
          <li>A node: appended.</li>
          <li>An array: each item appended, including nested arrays.</li>
          <li>
            A function returning text: a text node with an effect. The runtime calls{" "}
            <code>String()</code>.
          </li>
        </ul>
        <p>
          A function that returns an element does not mount it.{" "}
          <code>{"{() => (open.get() ? <aside>Notes</aside> : null)}"}</code> becomes the text{" "}
          <code>"[object HTMLElement]"</code> or <code>"null"</code>. Show and hide with{" "}
          <code>hidden</code>, or replace children from an effect.
        </p>
      </section>

      <section panel stack gap="1rem">
        <h2>Props</h2>
        <ul stack gap="0.5rem">
          <li>A string, number, or boolean is applied once.</li>
          <li>A function prop is a getter. It updates whenever the signals it reads change.</li>
          <li>
            <code>onClick</code>, <code>onInput</code>, and every other <code>on*</code> prop is a
            browser listener, registered once.
          </li>
          <li>
            <code>ref</code> runs once with the element. It does not re-run.
          </li>
          <li>
            Unknown keys become attributes. Juice attributes such as <code>stack</code> and{" "}
            <code>gap</code> are ordinary unknown keys.
          </li>
        </ul>
        <GreetingDemo />
      </section>

      <section panel stack gap="1rem">
        <h2>Lists are DOM, not a template loop</h2>
        <p>
          A function child can only replace text. For a list, hold the container and rewrite its
          children from an effect. <code>replaceChildren</code> drops the previous nodes.
        </p>
        <CodeBlock code={listCode} label="list.tsx" language="tsx" />
        <p>
          <code>bindList</code> keeps a node per key when rows must preserve focus and effects. It
          is exported but experimental. For small queues, the non-keyed rewrite is the default.
        </p>
      </section>

      <section panel stack gap="1rem">
        <h2>Show and hide without replacing</h2>
        <p>
          When the panel should keep its node, hold the element and flip <code>hidden</code> from
          an effect.
        </p>
        <DisclosureDemo />
      </section>
    </DocPage>
  );
}
