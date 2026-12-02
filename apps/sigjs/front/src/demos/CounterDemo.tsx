import { Signal } from "@citrusworx/sigjs";

export function CounterDemo() {
  const count = Signal(0);

  return (
    <div surface="sig-demo" rounded="lg" padding="1.25rem" stack gap="1rem">
      <div row centered gap="1rem" space="between">
        <div stack gap="0.25rem">
          <p fontSize="sm" fontWeight="600" muted>
            Signal(0)
          </p>
          <p fontSize="xl" fontWeight="700">
            <output aria-live="polite">{() => String(count.get())}</output>
          </p>
        </div>

        <div row centered gap="0.5rem">
          <button
            type="button"
            scale="sm"
            aria-label="Decrement"
            onClick={() => count.set(count.get() - 1)}
          >
            −
          </button>
          <button type="button" scale="sm" onClick={() => count.set(0)}>
            Reset
          </button>
          <button type="button" scale="sm" onClick={() => count.set(count.get() + 1)}>
            Add one
          </button>
        </div>
      </div>

      <p fontSize="sm" muted>
        Only the text node inside <code>output</code> is subscribed. The panel and buttons are
        created once.
      </p>
    </div>
  );
}
