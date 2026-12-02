import { ActionButton, ActionLink } from "../components/ActionButton";
import { CodeBlock } from "../components/CodeBlock";
import { DocPage } from "../components/DocPage";
import { PageIntro } from "../components/PageIntro";
import { batchCode, memoCode, signalCode } from "../content";
import { CounterDemo } from "../demos/CounterDemo";
import { GreetingDemo } from "../demos/GreetingDemo";

export function SignalsPage() {
  return (
    <DocPage>
      <PageIntro
        eyebrow="Lesson 1"
        title="Signals hold the values."
        lead="A signal is a value plus a subscriber set. get reads it. set replaces it and notifies every subscriber. Create one with Signal(initial)."
      >
        <div row centered gap="0.75rem">
          <ActionButton href="/learn/templating" label="Next: templating" />
          <ActionLink href="/examples" label="See examples" />
        </div>
      </PageIntro>

      <section panel stack gap="1rem">
        <h2>The whole state model</h2>
        <CodeBlock code={signalCode} label="signal.ts" language="ts" />
        <p>
          <code>Signal</code> is a factory. <code>new Signal(0)</code> is not the API. There is no
          exported <code>Signal&lt;T&gt;</code> type. The return value is an object with{" "}
          <code>get</code> and <code>set</code>.
        </p>
        <p>
          A <code>get()</code> inside an effect or memo subscribes that computation. A{" "}
          <code>get()</code> outside one returns the value and subscribes nothing. That difference
          is the whole reactivity model.
        </p>
      </section>

      <section panel stack gap="1rem">
        <h2>A live count</h2>
        <CounterDemo />
        <p>
          The function child <code>{"{() => String(count.get())}"}</code> reads the signal inside
          an effect. The effect writes the text node. The rest of the page is untouched.
        </p>
      </section>

      <section panel stack gap="1rem">
        <h2>set always notifies</h2>
        <p>
          <code>set</code> stores the next value, then notifies every current subscriber. There is
          no equality check. <code>count.set(1)</code> while the signal already holds{" "}
          <code>1</code> runs subscribers again. That behavior is frozen for 1.x.
        </p>
        <p>
          Objects and arrays are replaced, not watched. Mutating <code>user.name</code> or calling{" "}
          <code>items.push()</code> does not notify. Store the next reference instead.
        </p>
      </section>

      <section panel stack gap="1rem">
        <h2>Derived values belong in memo</h2>
        <p>
          Use <code>memo</code> for a cached derivation. Do not copy a signal into another signal
          with an effect.
        </p>
        <CodeBlock code={memoCode} label="greeting.ts" language="ts" />
        <GreetingDemo />
      </section>

      <section panel stack gap="1rem">
        <h2>Several writes, one flush</h2>
        <p>
          <code>batch</code> groups <code>set</code> calls so subscribers flush once, after the
          outermost call finishes.
        </p>
        <CodeBlock code={batchCode} label="batch.ts" language="ts" />
      </section>

      <section panel stack gap="1rem">
        <h2>Rules to keep</h2>
        <ul stack gap="0.5rem">
          <li>
            <code>get</code> outside an effect or memo is a plain read.
          </li>
          <li>
            <code>set</code> with the same value still notifies.
          </li>
          <li>
            Pass the signal object. Do not copy <code>.get()</code> into a variable and expect it
            to stay live.
          </li>
          <li>
            There is no <code>peek</code>, <code>update</code>, or <code>subscribe</code>. Use{" "}
            <code>untrack</code> and <code>effect</code>.
          </li>
        </ul>
      </section>
    </DocPage>
  );
}
