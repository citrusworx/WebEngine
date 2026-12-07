import { CodeBlock } from "../components/CodeBlock";
import { DocPage } from "../components/DocPage";
import { PageIntro } from "../components/PageIntro";
import { bindCode } from "../content";
import { version } from "virtual:site-version";

const entryPoints = [
  {
    entry: "@citrusworx/sigjs",
    values:
      "Signal, effect, batch, memo, untrack, bindList, jsx, jsxs, Fragment, mount, disposeTree, SigRouter, JSX"
  },
  { entry: "@citrusworx/sigjs/jsx-runtime", values: "jsx, jsxs, Fragment, mount, disposeTree, JSX" },
  { entry: "@citrusworx/sigjs/jsx-dev-runtime", values: "jsxDEV, jsxs, Fragment, JSX" },
  { entry: "@citrusworx/sigjs/sig-router", values: "SigRouter" },
  { entry: "@citrusworx/sigjs/juice", values: "bind" }
];

const exports = [
  {
    name: "Signal",
    kind: "function",
    status: "stable",
    description: "Creates { get, set } around an initial value. Not a class."
  },
  {
    name: "effect",
    kind: "function",
    status: "stable",
    description: "Runs now, tracks reads, returns an optional cleanup."
  },
  {
    name: "batch",
    kind: "function",
    status: "stable",
    description: "Groups writes so subscribers flush once."
  },
  {
    name: "memo",
    kind: "function",
    status: "stable",
    description: "Cached derived value with get only."
  },
  {
    name: "untrack",
    kind: "function",
    status: "stable",
    description: "Reads without subscribing the surrounding computation."
  },
  {
    name: "bindList",
    kind: "function",
    status: "experimental",
    description: "Keyed list. Reconcile rules may still change."
  },
  {
    name: "ListItem",
    kind: "type",
    status: "experimental",
    description: "Per-row getter passed to bindList's render."
  },
  {
    name: "jsx / jsxs",
    kind: "function",
    status: "stable",
    description: "Turns a tag into a DOM node. The automatic runtime imports these."
  },
  {
    name: "Fragment",
    kind: "const",
    status: "stable",
    description: "DocumentFragment with the same child rules."
  },
  {
    name: "mount",
    kind: "function",
    status: "stable",
    description: "Disposes the target's children, then inserts the node."
  },
  {
    name: "disposeTree",
    kind: "function",
    status: "stable",
    description: "Runs the cleanups attached to a node and its children."
  },
  {
    name: "SigRouter",
    kind: "class",
    status: "stable",
    description: "Exact paths, :param segments, and an optional \"*\" fallback."
  },
  {
    name: "Child",
    kind: "type",
    status: "stable",
    description: "Nodes, text, null, arrays, and text-only functions."
  },
  {
    name: "RouteParams",
    kind: "type",
    status: "stable",
    description: "Record<string, string> of matched :param values."
  },
  {
    name: "RouteFactory",
    kind: "type",
    status: "stable",
    description: "(params) => Node or null. Called on every visit."
  },
  {
    name: "RouteView",
    kind: "type",
    status: "stable",
    description: "Node, RouteFactory, or null."
  },
  {
    name: "bind",
    kind: "function",
    status: "stable",
    description: "Optional Juice adapter. Returns { state, dispose }."
  },
  {
    name: "JuiceBinding",
    kind: "type",
    status: "stable",
    description: "Return type of bind."
  },
  {
    name: "JuiceSignal",
    kind: "type",
    status: "stable",
    description: "{ get, set } used by the binding."
  },
  {
    name: "JuiceRuntimeName",
    kind: "type",
    status: "stable",
    description: "The runtime names bind accepts."
  },
  {
    name: "JuiceRuntimeState",
    kind: "type",
    status: "stable",
    description: "Maps each runtime name to its state shape."
  }
];

export function ReferencePage() {
  return (
    <DocPage>
      <PageIntro
        eyebrow="Reference"
        title="Every public export."
        lead={`Sig.js ${version} exports 42 stable symbols, 3 experimental symbols, and no internal entry points. This page is the freeze inventory in readable form.`}
      />

      <section panel stack gap="1rem">
        <h2>Entry points</h2>
        <div table-scroll tabindex="0" role="region" aria-label="Sig.js entry points">
          <table table striped>
            <thead>
              <tr>
                <th>Entry</th>
                <th>Values</th>
              </tr>
            </thead>
            <tbody>
              {entryPoints.map((entry) => (
                <tr>
                  <td>
                    <code>{entry.entry}</code>
                  </td>
                  <td>{entry.values}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section panel stack gap="1rem">
        <h2>Exports</h2>
        <div table-scroll tabindex="0" role="region" aria-label="Sig.js exports">
          <table table striped>
            <thead>
              <tr>
                <th>Export</th>
                <th>Kind</th>
                <th>Status</th>
                <th>What it does</th>
              </tr>
            </thead>
            <tbody>
              {exports.map((row) => (
                <tr>
                  <td>
                    <code>{row.name}</code>
                  </td>
                  <td>{row.kind}</td>
                  <td>{row.status}</td>
                  <td>{row.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section panel stack gap="1rem">
        <h2>Juice binding</h2>
        <p>
          The main entry does not import Juice. The adapter ships at{" "}
          <code>@citrusworx/sigjs/juice</code>. It copies a Juice host into a signal and, for five
          runtimes, writes back.
        </p>
        <CodeBlock code={bindCode} label="bind.ts" language="ts" />
        <p fontSize="sm" muted>
          Import the Juice JS entry, or call the matching <code>start*Runtime</code>, before{" "}
          <code>bind</code>. A host that was never enhanced returns <code>null</code> from{" "}
          <code>getState()</code>, and <code>bind</code> throws.
        </p>
      </section>

      <section panel stack gap="1rem">
        <h2>Stability</h2>
        <ul stack gap="0.5rem">
          <li>
            <strong>Stable</strong>: frozen at 1.0.0. A later breaking change is a major release.
          </li>
          <li>
            <strong>Experimental</strong>: exported on purpose and allowed to change.{" "}
            <code>bindList</code> and <code>ListItem</code> are the two names.
          </li>
          <li>
            <strong>Internal</strong>: not a package entry. <code>captureCleanupScope</code> and{" "}
            <code>attachNodeCleanup</code> are implementation details.
          </li>
        </ul>
      </section>
    </DocPage>
  );
}
