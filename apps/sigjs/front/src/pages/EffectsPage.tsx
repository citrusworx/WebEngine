import { ActionButton, ActionLink } from "../components/ActionButton";
import { CodeBlock } from "../components/CodeBlock";
import { DocPage } from "../components/DocPage";
import { PageIntro } from "../components/PageIntro";
import { effectCode } from "../content";
import { QueueDemo } from "../demos/QueueDemo";

export function EffectsPage() {
  return (
    <DocPage>
      <PageIntro
        eyebrow="Lesson 3"
        title="Effects write the rest."
        lead="An effect runs a function now, subscribes to the signals that function reads, and runs again when those signals change. Return a function to clean up."
      >
        <div row centered gap="0.75rem">
          <ActionButton href="/learn/router" label="Next: router" />
          <ActionLink href="/examples" label="Live examples" />
        </div>
      </PageIntro>

      <section panel stack gap="1rem">
        <h2>Run, track, clean up</h2>
        <CodeBlock code={effectCode} label="fetch.ts" language="ts" />
        <ul stack gap="0.5rem">
          <li>The callback runs immediately.</li>
          <li>Every signal read during that run becomes a dependency.</li>
          <li>Cleanup from the previous run runs before the next run.</li>
          <li>The disposer unsubscribes and runs the last cleanup. A second call does nothing.</li>
          <li>An effect inside a component is registered on that component's cleanup scope.</li>
        </ul>
        <p>
          Dependencies are rebuilt on every run. A branch that does not run is not a dependency for
          that run. Cleanup runs after the signal already holds the new value.
        </p>
      </section>

      <section panel stack gap="1rem">
        <h2>A queue that rewrites its rows</h2>
        <p>
          Keep a signal of data and one empty container. The effect rewrites the children. That is
          the right default when rows are cheap.
        </p>
        <QueueDemo />
      </section>

      <section panel stack gap="1rem">
        <h2>Effects to avoid</h2>
        <ul stack gap="0.5rem">
          <li>
            Do not copy one signal into another signal. Use <code>memo</code>.
          </li>
          <li>Do not create an effect at module scope for a view. The router cannot stop it.</li>
          <li>
            Do not assume the cleanup sees the previous value. Use <code>untrack</code> if a read
            should not subscribe.
          </li>
          <li>
            Do not build a keyed list by hand. Use <code>bindList</code> when identity matters.
          </li>
        </ul>
      </section>

      <section panel stack gap="1rem">
        <h2>Lifecycle</h2>
        <p>
          There is no <code>onMount</code> callback and no <code>onCleanup</code> export. Cleanup
          is the function you return from <code>effect</code>, plus the disposers the JSX runtime
          stores for you.
        </p>
        <p>
          <code>mount</code> and <code>SigRouter</code> dispose the current children, then insert
          the next tree. A route factory runs again on the next visit, so its effects are new. A
          prebuilt node is reused with effects already stopped.
        </p>
      </section>
    </DocPage>
  );
}
