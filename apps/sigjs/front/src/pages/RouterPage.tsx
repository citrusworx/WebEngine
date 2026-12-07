import { ActionButton, ActionLink } from "../components/ActionButton";
import { CodeBlock } from "../components/CodeBlock";
import { DocPage } from "../components/DocPage";
import { PageIntro } from "../components/PageIntro";
import { routerCode } from "../content";
import { RouterDemo } from "../demos/RouterDemo";

export function RouterPage() {
  return (
    <DocPage>
      <PageIntro
        eyebrow="Lesson 4"
        title="Routes swap one region."
        lead="SigRouter intercepts in-app links, listens for popstate, and replaces one container's children. It is not a file-based router and not a data loader."
      >
        <div row centered gap="0.75rem">
          <ActionButton href="/examples" label="See examples" />
          <ActionLink href="/reference" label="Router API" />
        </div>
      </PageIntro>

      <section panel stack gap="1rem">
        <h2>Register factories</h2>
        <CodeBlock code={routerCode} label="router.ts" language="ts" />
        <p>
          Pass a function, not a prebuilt node. On each navigation the router disposes the current
          children, calls the factory, and replaces the target. A prebuilt node is reused with its
          effects already disposed.
        </p>
      </section>

      <section panel stack gap="1rem">
        <h2>Try it</h2>
        <RouterDemo />
      </section>

      <section panel stack gap="1rem">
        <h2>Paths and fallbacks</h2>
        <ul stack gap="0.5rem">
          <li>
            Exact paths: <code>/examples</code>.
          </li>
          <li>
            Parametric paths: <code>/learn/:topic</code> passes <code>{"{ topic: string }"}</code>.
          </li>
          <li>
            A <code>"*"</code> fallback catches missing routes.
          </li>
          <li>
            <code>has</code> checks registration, not a match. <code>has("/user/42")</code> is
            false after <code>set("/user/:id")</code>.
          </li>
          <li>
            Modifier-clicks, <code>target="_blank"</code>, and <code>download</code> are left alone.
          </li>
          <li>An unknown path with no fallback does nothing.</li>
        </ul>
      </section>

      <section panel stack gap="1rem">
        <h2>Keep the shell outside the target</h2>
        <p>
          Put the router target on the region that should swap. Keep the nav outside it if the nav
          should stay mounted. On this site, the header and footer mount once and{" "}
          <code>#view</code> swaps.
        </p>
      </section>
    </DocPage>
  );
}
