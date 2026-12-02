import { Signal, effect } from "@citrusworx/sigjs";
import { listExamples, type ExampleRecord } from "../api/examples";
import { Render } from "../render";
import { CodeBlock } from "../components/CodeBlock";

export function RemoteExamples() {
  const examples = Signal<ExampleRecord[] | null>(null);
  const error = Signal("");

  effect(() => {
    const controller = new AbortController();
    examples.set(null);
    error.set("");

    listExamples(controller.signal)
      .then((rows) => examples.set(rows))
      .catch((reason: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        error.set(reason instanceof Error ? reason.message : "Could not load examples.");
      });

    return () => controller.abort();
  });

  return (
    <Render>
      {() => {
        const message = error.get();
        if (message) {
          return (
            <div surfaceTone="muted" rounded="md" padding="1rem" stack gap="0.5rem">
              <p>
                The Seltzer API is not answering. Start it with{" "}
                <code>yarn workspace @citrusworx/sigjs-site-back dev</code>.
              </p>
              <p fontSize="sm" muted>
                {message}
              </p>
            </div>
          );
        }

        const rows = examples.get();
        if (!rows) {
          return (
            <p fontSize="sm" muted>
              Loading examples from the Seltzer API…
            </p>
          );
        }

        if (rows.length === 0) {
          return (
            <p fontSize="sm" muted>
              The API is running, but the example resource is empty.
            </p>
          );
        }

        return (
          <div stack gap="1rem">
            {rows.map((row) => (
              <article panel stack gap="0.75rem">
                <h3>{row.title}</h3>
                <p>{row.summary}</p>
                <CodeBlock code={row.code} label={row.slug} language={row.language} />
              </article>
            ))}
          </div>
        );
      }}
    </Render>
  );
}
