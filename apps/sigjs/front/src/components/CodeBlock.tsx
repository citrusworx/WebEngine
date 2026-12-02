export function CodeBlock(props: {
  code: string;
  label?: string;
  language?: string;
}) {
  return (
    <figure>
      {props.label ? (
        <figcaption row space="between" gap="1rem" fontSize="sm" muted>
          <span>{props.label}</span>
          {props.language ? <span>{props.language}</span> : null}
        </figcaption>
      ) : null}
      <div
        table-scroll
        tabindex="0"
        role="region"
        aria-label={props.label ? `${props.label} code` : "Code example"}
      >
        <pre
          surface="sig-code"
          rounded="lg"
          padding="1.25rem"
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
