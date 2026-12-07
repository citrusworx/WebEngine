import { CopyButton } from "./CopyButton";

export type CapturedResponse = {
  label: string;
  method: string;
  path: string;
  status: number;
  statusText: string;
  headers: string;
  body: string;
  note?: string;
};

export function HttpInspector(props: { capture: CapturedResponse }) {
  const c = props.capture;
  const statusTone = c.status >= 400 ? "error" : c.status >= 300 ? "warn" : "ok";
  const raw = `HTTP/1.1 ${c.status} ${c.statusText}\n${c.headers}\n\n${c.body}`;
  return (
    <article panel stack gap="1rem">
      <div row space="between" gap="1rem" wrap>
        <div row gap="0.5rem" wrap centered>
          <span badge>{c.method}</span>
          <code font="source-code-pro" fontSize="sm">{c.path}</code>
        </div>
        <div row gap="0.5rem" wrap centered>
          <span badge>{statusTone === "error" ? "error" : statusTone === "warn" ? "redirect" : "success"}</span>
          <strong>{c.status} {c.statusText}</strong>
        </div>
      </div>

      <div grid="2x1" gap="1rem">
        <div stack gap="0.5rem">
          <p fontSize="sm" muted>Request</p>
          <div surface="seltzer-http" rounded="lg" padding="1rem" stack gap="0.35rem">
            <div row gap="0.5rem" wrap>
              <span muted fontSize="sm">Method</span>
              <code font="source-code-pro" fontSize="sm">{c.method}</code>
            </div>
            <div row gap="0.5rem" wrap>
              <span muted fontSize="sm">Path</span>
              <code font="source-code-pro" fontSize="sm">{c.path}</code>
            </div>
          </div>
        </div>

        <div stack gap="0.5rem">
          <p fontSize="sm" muted>Response</p>
          <div surface="seltzer-http" rounded="lg" padding="1rem" stack gap="0.35rem">
            <div row gap="0.5rem" wrap>
              <span muted fontSize="sm">Status</span>
              <code font="source-code-pro" fontSize="sm">{c.status} {c.statusText}</code>
            </div>
            <div stack gap="0.25rem">
              <span muted fontSize="sm">Headers</span>
              <code font="source-code-pro" fontSize="sm">{c.headers}</code>
            </div>
          </div>
        </div>
      </div>

      <div stack gap="0.5rem">
        <div row space="between" gap="1rem" wrap>
          <p fontSize="sm" muted>Body</p>
          <CopyButton text={c.body} label="Copy body" />
        </div>
        <div table-scroll tabindex="0" role="region" aria-label={`${c.label} response body`}>
          <pre surface="seltzer-code" rounded="lg" padding="1rem" font="source-code-pro" fontSize="sm">
            <code font="source-code-pro" fontSize="sm">{c.body}</code>
          </pre>
        </div>
      </div>

      {props.capture.note ? <p fontSize="sm" muted>{props.capture.note}</p> : null}
      <div row gap="0.5rem">
        <CopyButton text={raw} label="Copy raw response" />
      </div>
    </article>
  );
}
