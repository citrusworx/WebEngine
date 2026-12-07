import { CopyButton } from "./CopyButton";

export function CodeBlock(props: {
  code: string;
  label?: string;
  language?: string;
  copy?: boolean;
  surface?: string;
}) {
  const ariaLabel = props.label ? `${props.label} code` : "Code example";
  return (
    <figure>
      {props.label || props.copy !== false ? (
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
          surface={props.surface ?? "seltzer-code"}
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
