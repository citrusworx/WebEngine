import { CopyButton } from "./CopyButton";

/**
 * Read-only code panel. Wrapped in a keyboard-focusable scroll region so long
 * CLI lines stay reachable on narrow screens without breaking layout.
 */
export function CodeBlock(props: {
  code: string;
  label?: string;
  language?: string;
  copy?: boolean;
}) {
  const ariaLabel = props.label ? `${props.label} code` : "Code example";

  return (
    <figure>
      {props.label || props.copy ? (
        <figcaption row space="between" gap="1rem" fontSize="sm" muted>
          <span>
            {props.label ?? "Output"}
            {props.language ? ` · ${props.language}` : ""}
          </span>
          {props.copy === false ? null : (
            <CopyButton text={props.code} label={`Copy ${props.label ?? "output"}`} />
          )}
        </figcaption>
      ) : null}
      <div table-scroll tabindex="0" role="region" aria-label={ariaLabel}>
        <pre
          surface="grape-code"
          rounded="lg"
          padding="1rem"
          font="source-code-pro"
          fontSize="sm"
        >
          <code font="source-code-pro" fontSize="sm">
            {props.code}
          </code>
        </pre>
      </div>
    </figure>
  );
}
