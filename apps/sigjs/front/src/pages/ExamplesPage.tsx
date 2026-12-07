import { DocPage } from "../components/DocPage";
import { PageIntro } from "../components/PageIntro";
import { CounterDemo } from "../demos/CounterDemo";
import { DisclosureDemo } from "../demos/DisclosureDemo";
import { GreetingDemo } from "../demos/GreetingDemo";
import { QueueDemo } from "../demos/QueueDemo";
import { RemoteExamples } from "../demos/RemoteExamples";

export function ExamplesPage() {
  return (
    <DocPage>
      <PageIntro
        eyebrow="Examples"
        title="The library, running."
        lead="Every example below is the real primitive, not a screenshot. The last section fetches its code from the Seltzer API and a Nectarine resource."
      />

      <section panel stack gap="1.5rem">
        <h2>Live examples</h2>
        <div grid="2x2" gap="1.25rem">
          <div stack gap="0.75rem">
            <h3>Live text</h3>
            <CounterDemo />
          </div>
          <div stack gap="0.75rem">
            <h3>Derived value</h3>
            <GreetingDemo />
          </div>
          <div stack gap="0.75rem">
            <h3>List rewrite</h3>
            <QueueDemo />
          </div>
          <div stack gap="0.75rem">
            <h3>Visibility</h3>
            <DisclosureDemo />
          </div>
        </div>
      </section>

      <section panel stack gap="1.5rem">
        <h2>Fetched from Seltzer</h2>
        <p>
          The front end requests <code>/api/examples</code>. Seltzer serves the route and Nectarine
          owns the resource definition. With no database configured, the API answers from its
          in-process seed.
        </p>
        <RemoteExamples />
      </section>
    </DocPage>
  );
}
