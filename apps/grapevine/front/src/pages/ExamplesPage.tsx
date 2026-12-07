import { CodeBlock } from "../components/CodeBlock";
import { DocPage } from "../components/DocPage";
import { OutputTabs } from "../components/OutputTabs";
import { PageIntro } from "../components/PageIntro";
import { PlanOutput } from "../components/PlanOutput";
import { PlanExplorer } from "../demos/PlanExplorer";
import {
  applyCode,
  destroyCode,
  destroyOrder,
  fixtureNote,
  fixtureYaml,
  planNote,
  planOutput,
  planResources,
  reproduceCode,
  validateNote,
  validateOutput
} from "../content";

export function ExamplesPage() {
  return (
    <DocPage>
      <PageIntro
        eyebrow="Examples"
        title="Validate and plan a real stack. Stop before apply."
        lead="This walkthrough runs the credential-free half of the lifecycle against the full-stack blueprint. Every panel below is the real grape CLI output; nothing here contacts DigitalOcean."
      />

      <section panel stack gap="1rem">
        <h2>1 · The fixture</h2>
        <p>
          The 04 blueprint is one apply that creates a tag, a generated SSH key, a VPC, a droplet,
          and a firewall. Later entries reference earlier names.
        </p>
        <CodeBlock code={fixtureYaml} label="04-full-web-stack.yaml" language="yaml" />
        <p fontSize="sm" muted>
          {fixtureNote}
        </p>
      </section>

      <section panel stack gap="1rem">
        <h2>2 · Validate and plan</h2>
        <p>
          Both commands are dry: no token, no DigitalOcean calls. Switch the panel to compare the
          schema summary with the create graph.
        </p>
        <OutputTabs
          label="Validate and plan output"
          tabs={[
            {
              id: "validate",
              label: "grape validate",
              render: () => (
                <CodeBlock code={validateOutput} label="grape validate" language="text" />
              )
            },
            {
              id: "plan",
              label: "grape plan",
              render: () => <CodeBlock code={planOutput} label="grape plan" language="text" />
            }
          ]}
        />
        <p fontSize="sm" muted>
          {validateNote}
        </p>
        <PlanOutput
          resources={planResources}
          caption="plan labels each node would create. apply is the only command that performs them."
        />
        <p fontSize="sm" muted>
          {planNote}
        </p>
      </section>

      <section panel stack gap="1rem">
        <h2>3 · Walk the ordering</h2>
        <p>
          Advance through the graph in apply order. Each step names what it depends on. The droplet
          resolves its VPC, tag, and key; the firewall resolves its droplet.
        </p>
        <PlanExplorer />
      </section>

      <section surface="grape-warn" rounded="lg" padding="1.25rem" stack gap="0.75rem">
        <div row gap="0.5rem" wrap centered>
          <h2>4 · Mutating commands</h2>
          <span badge>needs DO_TOKEN</span>
          <span badge>creates billable resources</span>
        </div>
        <p>
          The commands below change real infrastructure. This site does not run them. Replace{" "}
          <code>REPLACE_WITH_YOUR_IP</code> before <code>apply</code> so SSH is limited to your
          address.
        </p>
        <CodeBlock code={applyCode} label="apply (mutates)" language="bash" />
        <CodeBlock code={destroyCode} label="destroy (mutates)" language="bash" />
        <p fontSize="sm">
          Destroy order: {destroyOrder.join(" → ")}. Default VPCs, ambiguous names, and the default
          project are skipped; attached volumes are not detached first.
        </p>
      </section>

      <section panel stack gap="1rem">
        <h2>5 · Reproduce it</h2>
        <p>
          Copy the blueprint, validate, and plan. Stop before step 4 unless you intend to create
          resources.
        </p>
        <CodeBlock code={reproduceCode} label="quickstart" language="bash" />
        <p fontSize="sm" muted>
          Steps 1–3 are credential-free. Step 4 is the only command that mutates DigitalOcean.
        </p>
      </section>
    </DocPage>
  );
}
