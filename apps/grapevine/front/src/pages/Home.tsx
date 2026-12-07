import { ActionButton, ActionLink } from "../components/ActionButton";
import { CodeBlock } from "../components/CodeBlock";
import { FixtureGraph } from "../components/FixtureGraph";
import { OutputTabs } from "../components/OutputTabs";
import { PlanOutput } from "../components/PlanOutput";
import { Section } from "../components/Section";
import {
  fixtureNote,
  fixtureYaml,
  heroPlanCommand,
  planNote,
  planOutput,
  planResources,
  validateOutput
} from "../content";
import { version } from "virtual:site-version";

const capabilities = [
  {
    kicker: "Config",
    title: "A Zod schema, not a DSL",
    body: "grapeConfigSchema pins provider to \"digitalocean\" and validates resources. loadGrapeConfig reads a local path or HTTP(S) URL, as YAML or JSON.",
    href: "/docs",
    link: "Config keys"
  },
  {
    kicker: "Plan",
    title: "A graph you can read",
    body: "planGrapeConfig normalizes the config into ordered resource nodes with counts and warnings. It touches no DigitalOcean state.",
    href: "/examples",
    link: "See the plan"
  },
  {
    kicker: "Apply",
    title: "Create in one fixed order",
    body: "applyGrapeConfig creates tags, keys, VPCs, then droplets, then firewalls and the rest. Same-apply names resolve; unique names are adopted.",
    href: "/docs",
    link: "Apply behavior"
  },
  {
    kicker: "Adapter",
    title: "Or call DigitalOcean directly",
    body: "createVPC, createDroplet, and createFireWall are ordinary functions. 31 catalog products are described; DigitalOcean is the only provider.",
    href: "/docs",
    link: "Public API"
  }
];

export function Home() {
  return (
    <>
      <section hero>
        <div container narrow stack gap="1.5rem" centered>
          <p hero-eyebrow>
            <span badge>DigitalOcean apply engine · v{version}</span>
          </p>
          <h1 hero-title>
            Draw the graph.
            <br />
            Then spend.
          </h1>
          <p hero-subtitle>
            Grapevine validates a YAML file, plans the create order, and applies it to
            DigitalOcean — or hands you the same calls as plain functions. No state file, no
            second cloud.
          </p>
          <div hero-actions>
            <ActionButton href="/examples" label="Run the walkthrough" />
            <ActionLink href="/docs" label="Read the docs" />
          </div>
          <div hero-meta>
            <CodeBlock code={heroPlanCommand} label="shell" language="bash" copy={false} />
          </div>
        </div>
      </section>

      <Section
        eyebrow="The fixture"
        title="One YAML file describes the whole stack."
        lead="A tag, a generated SSH key, a VPC, a droplet, and a firewall. Names written earlier are referenced later: the droplet joins the VPC, and the firewall attaches to the droplet, all in a single apply."
      >
        <div grid="2x1" gap="2rem">
          <div stack gap="0.5rem">
            <CodeBlock code={fixtureYaml} label="04-full-web-stack.yaml" language="yaml" />
            <p fontSize="sm" muted>
              {fixtureNote}
            </p>
          </div>
          <div stack gap="1rem">
            <h3>Dependencies it encodes</h3>
            <FixtureGraph />
          </div>
        </div>
      </Section>

      <Section
        surface="surface"
        eyebrow="Before apply"
        title="Validate and plan, without a token."
        lead="grape validate parses the schema. grape plan prints the resource graph apply would create. Neither contacts DigitalOcean."
      >
        <div stack gap="1.5rem">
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
          <PlanOutput
            resources={planResources}
            caption="Each row is a create action in apply order. plan labels the graph; apply performs it."
          />
          <p fontSize="sm" muted>
            {planNote}
          </p>
        </div>
      </Section>

      <Section
        eyebrow="The library"
        title="A client, an apply engine, and a graph."
        lead="Grapevine is usable on its own. KiwiEngine is not required, and the package ships its own grape binary."
      >
        <div grid="2x2" gap="1.25rem">
          {capabilities.map((item) => (
            <article panel stack gap="0.75rem">
              <p>
                <span badge>{item.kicker}</span>
              </p>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
              <a href={item.href} fontWeight="600">
                {item.link} →
              </a>
            </article>
          ))}
        </div>
      </Section>

      <section cta>
        <div container narrow centered stack gap="1.25rem">
          <p>
            <span badge>Start here</span>
          </p>
          <h2>Validate a free VPC first.</h2>
          <p fontSize="md">
            The 01 blueprint creates a tag and a VPC with no droplet cost. Validate and plan it, then
            read the walkthrough for the full stack.
          </p>
          <div row centered gap="1rem" wrap>
            <ActionButton href="/examples" label="Run the walkthrough" />
            <ActionLink href="/docs" label="Read the docs" />
          </div>
        </div>
      </section>
    </>
  );
}
