function Node(props: { kind: string; name: string; detail: string }) {
  return (
    <article panel stack gap="0.35rem">
      <span badge>{props.kind}</span>
      <strong>{props.name}</strong>
      <span fontSize="sm" muted>
        {props.detail}
      </span>
    </article>
  );
}

/**
 * A plain-language dependency view of the 04 full-stack fixture. The text
 * carries the meaning; the cards are a visual echo.
 */
export function FixtureGraph() {
  return (
    <div
      stack
      gap="0.75rem"
      role="group"
      aria-label="Dependency order inside the full-stack fixture"
    >
      <div grid="3x1" gap="1rem">
        <Node kind="tag" name="grapevine" detail="label only" />
        <Node kind="ssh_key" name="grapevine" detail="generate + upload" />
        <Node kind="vpc" name="grapevine" detail="nyc1 · 10.120.0.0/16" />
      </div>
      <p row centered gap="0.5rem" fontSize="sm" muted>
        <span aria-hidden="true">↓</span>
        <span>the droplet needs the VPC, tag, and SSH key</span>
      </p>
      <Node kind="droplet" name="grapevine-web-01" detail="vpc=grapevine · tags=[grapevine]" />
      <p row centered gap="0.5rem" fontSize="sm" muted>
        <span aria-hidden="true">↓</span>
        <span>the firewall needs the droplet</span>
      </p>
      <Node kind="firewall" name="grapevine-web" detail="droplets=[grapevine-web-01]" />
    </div>
  );
}
