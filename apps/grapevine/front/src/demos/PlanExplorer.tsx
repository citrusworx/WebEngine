import { Signal } from "@citrusworx/sigjs";
import { planSteps } from "../content";
import { Render } from "../render";

/**
 * Read-only walkthrough of the dry-run plan. Steps advance in apply order so a
 * reader can see where each dependency is resolved. Nothing is sent.
 */
export function PlanExplorer() {
  const index = Signal(0);
  const last = planSteps.length - 1;
  const current = () => planSteps[index.get()];

  return (
    <div panel stack gap="1.25rem">
      <div row space="between" centered gap="1rem" wrap>
        <h3>Walk the plan in apply order</h3>
        <span badge>{() => `Step ${index.get() + 1} of ${planSteps.length}`}</span>
      </div>

      <div aria-live="polite">
        <Render>
          {() => {
            const step = current();
            return (
              <div stack gap="0.5rem">
                <div row gap="0.5rem" wrap centered>
                  <span badge>{step.kind}</span>
                  <strong>{step.name}</strong>
                  <span fontSize="sm" muted>
                    {step.action}
                  </span>
                </div>
                <p>{step.detail}</p>
                <div row gap="0.5rem" wrap fontSize="sm">
                  <span muted>Depends on</span>
                  {step.dependsOn.length > 0 ? (
                    step.dependsOn.map((dependency) => <span badge>{dependency}</span>)
                  ) : (
                    <span>nothing yet — a root resource</span>
                  )}
                </div>
              </div>
            );
          }}
        </Render>
      </div>

      <div row gap="0.5rem" wrap>
        <button
          type="button"
          scale="sm"
          onClick={() => index.set(Math.max(0, index.get() - 1))}
        >
          Previous
        </button>
        <button
          type="button"
          scale="sm"
          onClick={() => index.set(Math.min(last, index.get() + 1))}
        >
          Next
        </button>
        <button type="button" scale="sm" onClick={() => index.set(0)}>
          Restart
        </button>
      </div>

      <div row gap="0.4rem" wrap aria-label="Plan steps">
        {planSteps.map((step, i) => (
          <button
            type="button"
            scale="sm"
            aria-label={`Step ${i + 1}: ${step.kind} ${step.name}`}
            aria-current={() => (index.get() === i ? "step" : undefined)}
            onClick={() => index.set(i)}
          >
            {i + 1}
            <span muted> {step.kind}</span>
          </button>
        ))}
      </div>

      <p fontSize="sm" muted>
        The dry-run prints the graph; it never contacts DigitalOcean. <code>grape apply</code> is the
        command that would create these resources, and it needs a token.
      </p>
    </div>
  );
}
