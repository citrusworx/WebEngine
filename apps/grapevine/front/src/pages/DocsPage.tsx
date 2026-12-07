import { CodeBlock } from "../components/CodeBlock";
import { DocPage } from "../components/DocPage";
import { PageIntro } from "../components/PageIntro";
import {
  apiExports,
  applyOrder,
  cliCommands,
  configKeys,
  destroyOrder,
  installCode,
  maturityNote,
  products,
  programmaticCode,
  reproduceCode,
  resourceKeys
} from "../content";
import { version } from "virtual:site-version";

const kindLabel: Record<string, string> = {
  safe: "no API",
  read: "reads live",
  mutate: "mutates",
  local: "local files"
};

export function DocsPage() {
  return (
    <DocPage>
      <PageIntro
        eyebrow="Docs"
        title="Everything the package actually does."
        lead={`Grapevine, published as v${version} and checked against libraries/grapevine/src. DigitalOcean is the only provider. There is no state file, no drift reconciler, and no multi-cloud layer.`}
      />

      <section panel stack gap="1rem">
        <h2>Install</h2>
        <CodeBlock code={installCode} label="install" language="bash" />
        <p>
          The published package is <code>{`@citrusworx/grapevine@${version}`}</code> on npm. It ships{" "}
          <code>dist</code>, <code>catalog/digitalocean.json</code>, and{" "}
          <code>examples/blueprints</code>, and installs the <code>grape</code> binary at{" "}
          <code>dist/bin/cli.js</code>. Node 20+ is required. <code>validate</code> and{" "}
          <code>plan</code> need neither a token nor network access.
        </p>
        <div table-scroll tabindex="0" role="region" aria-label="Published versus checkout">
          <table table striped>
            <thead>
              <tr>
                <th>Aspect</th>
                <th>Published package</th>
                <th>Workspace checkout</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Build</td>
                <td>Prebuilt <code>dist</code></td>
                <td>
                  Run <code>yarn build</code> in <code>libraries/grapevine</code> (tsc + blueprint
                  copy)
                </td>
              </tr>
              <tr>
                <td>Blueprints</td>
                <td>Included; <code>grape init</code> works</td>
                <td>Copied from <code>examples/blueprints</code> at build</td>
              </tr>
              <tr>
                <td>Binary</td>
                <td>
                  <code>grape</code> / <code>npx grape</code>
                </td>
                <td>
                  <code>node dist/bin/cli.js</code> after build
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section panel stack gap="1rem">
        <h2>The grape CLI</h2>
        <p>
          Every command accepts <code>-c/--config &lt;path|url&gt;</code>, <code>--json</code>,{" "}
          <code>-y/--yes</code>, and <code>--dry-run</code>. The alias <code>teardown</code> is the
          same as <code>destroy</code>, and <code>metrics</code> is the same as{" "}
          <code>telemetry</code>.
        </p>
        <div table-scroll tabindex="0" role="region" aria-label="Grape CLI commands">
          <table table striped>
            <thead>
              <tr>
                <th>Command</th>
                <th>What it does</th>
                <th>Effect</th>
              </tr>
            </thead>
            <tbody>
              {cliCommands.map((command) => (
                <tr>
                  <td>
                    <code>{command.command}</code>
                  </td>
                  <td>{command.description}</td>
                  <td>
                    <span badge>{kindLabel[command.kind]}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section panel stack gap="1rem">
        <h2>Config</h2>
        <p>
          Top-level keys are parsed by <code>grapeConfigSchema</code>. Only{" "}
          <code>provider: digitalocean</code> validates; anything else is rejected.
        </p>
        <div table-scroll tabindex="0" role="region" aria-label="Top-level config keys">
          <table table striped>
            <thead>
              <tr>
                <th>Key</th>
                <th>Type</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {configKeys.map((key) => (
                <tr>
                  <td>
                    <code>{key.key}</code>
                  </td>
                  <td>{key.value}</td>
                  <td>{key.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h3>resources.*</h3>
        <p>
          One key per applied resource kind. A kind that is validated but not implemented is still
          rejected by apply where no HTTP path exists.
        </p>
        <div row gap="0.5rem" wrap>
          {resourceKeys.map((key) => (
            <span badge>
              <code>{key}</code>
            </span>
          ))}
        </div>
      </section>

      <section panel stack gap="1rem">
        <h2>Supported DigitalOcean resources</h2>
        <p>{maturityNote}</p>
        <div table-scroll tabindex="0" role="region" aria-label="DigitalOcean catalog products">
          <table table striped>
            <thead>
              <tr>
                <th>Product</th>
                <th>Maturity</th>
                <th>YAML apply</th>
                <th>Operations</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr>
                  <td>
                    <code>{product.id}</code>
                  </td>
                  <td>{product.maturity}</td>
                  <td>{product.yaml ? "yes" : "no"}</td>
                  <td>{product.operations}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section panel stack gap="1rem">
        <h2>validate, plan, apply, destroy</h2>
        <div stack gap="0.75rem">
          <article panel stack gap="0.5rem">
            <h3>validate</h3>
            <p>
              Loads the config, runs the Zod schema, normalizes short resources, and prints provider,
              region, counts, and resource names. No DigitalOcean call and no token.
            </p>
          </article>
          <article panel stack gap="0.5rem">
            <h3>plan</h3>
            <p>
              Prints the resource graph apply would create, with per-resource detail and warnings.{" "}
              <code>apply --dry-run</code> prints the identical graph. It never mutates
              DigitalOcean.
            </p>
          </article>
          <article panel stack gap="0.5rem">
            <h3>apply</h3>
            <p>
              Creates resources in the fixed order below. An existing resource with a unique
              matching name is adopted with a warning (SSH key, VPC, project, volume, Kubernetes
              cluster). A <code>vpc:</code> or <code>droplets:</code> reference resolves against
              names created earlier in the same apply. A generated SSH key is written to{" "}
              <code>.grape/ssh/&lt;name&gt;</code> (or <code>private_key_path</code>); apply reports
              the path, never the key. There is no rollback and no state file.
            </p>
          </article>
          <article panel stack gap="0.5rem">
            <h3>destroy / teardown</h3>
            <p>
              Matches unique live names from the config and/or droplets with <code>--tag</code>,
              plus firewalls clearly attached to those droplets. Default VPCs and ambiguous names
              are skipped. Local generated private keys are not deleted. It requires{" "}
              <code>DO_TOKEN</code>, and off a TTY it requires <code>--yes</code>.{" "}
              <code>--dry-run</code> prints the delete plan only.
            </p>
          </article>
        </div>

        <h3>Apply order</h3>
        <ol stack gap="0.35rem">
          {applyOrder.map((step, index) => (
            <li>
              <strong>
                {index + 1}. {step.label}
              </strong>{" "}
              <span muted>{step.note}</span>
            </li>
          ))}
        </ol>

        <h3>Destroy order</h3>
        <p>{destroyOrder.join(" → ")}.</p>
        <p fontSize="sm" muted>
          The default project is never deleted. Attached volumes are not detached first, so that
          delete fails and is reported. CDN endpoints are removed before certificates and Spaces.
        </p>
      </section>

      <section panel stack gap="1rem">
        <h2>Public API</h2>
        <p>
          Everything below is exported from <code>@citrusworx/grapevine</code>. The DigitalOcean
          adapter modules are re-exported in full.
        </p>
        <div table-scroll tabindex="0" role="region" aria-label="Public API groups">
          <table table striped>
            <thead>
              <tr>
                <th>Group</th>
                <th>Exports</th>
              </tr>
            </thead>
            <tbody>
              {apiExports.map((group) => (
                <tr>
                  <td>
                    <strong>{group.group}</strong>
                  </td>
                  <td>
                    <code>{group.items}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <CodeBlock code={programmaticCode} label="plan.ts" language="ts" />
        <p fontSize="sm" muted>
          <code>planGrapeConfig</code> is pure. <code>applyGrapeConfig</code> is the call that
          creates resources; it needs <code>DO_TOKEN</code> (or <code>credentials.env</code>).
        </p>
      </section>

      <section panel stack gap="1rem">
        <h2>Reproduce the example</h2>
        <CodeBlock code={reproduceCode} label="quickstart" language="bash" />
        <p fontSize="sm" muted>
          Steps 1–3 are credential-free and safe to run here. Step 4 is the only mutating command;
          replace <code>REPLACE_WITH_YOUR_IP</code> first so SSH is not opened to a bogus source.
        </p>
      </section>

      <section panel stack gap="1rem">
        <h2>What is not here</h2>
        <ul stack gap="0.5rem">
          <li>No state file, so apply is create-oriented and there is no drift reconciler.</li>
          <li>No rollback and no partial-failure cleanup.</li>
          <li>No second provider. AWS and GCP are not represented; the catalog is the extension point.</li>
          <li>
            No Vite build or <code>dist/</code> upload for Spaces; the 05 blueprint provisions the
            bucket and CDN only.
          </li>
        </ul>
      </section>
    </DocPage>
  );
}
