export function PlanOutput(props: {
  resources: Array<{ kind: string; name: string; detail: Record<string, string> }>;
  caption?: string;
}) {
  return (
    <div panel stack gap="1rem">
      <div row space="between" centered gap="1rem" wrap>
        <h3>Resource graph</h3>
        <span badge>dry-run · no mutations</span>
      </div>
      <div table-scroll tabindex="0" role="region" aria-label="Plan resources and actions">
        <table table striped>
          <thead>
            <tr>
              <th>Action</th>
              <th>Kind</th>
              <th>Name</th>
              <th>Detail</th>
            </tr>
          </thead>
          <tbody>
            {props.resources.map((resource) => {
              const detail = Object.entries(resource.detail)
                .map(([key, value]) => `${key}=${value}`)
                .join("  ");
              return (
                <tr>
                  <td>
                    <span badge>would create</span>
                  </td>
                  <td>
                    <code>{resource.kind}</code>
                  </td>
                  <td>{resource.name}</td>
                  <td>{detail || "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {props.caption ? (
        <p fontSize="sm" muted>
          {props.caption}
        </p>
      ) : null}
    </div>
  );
}
