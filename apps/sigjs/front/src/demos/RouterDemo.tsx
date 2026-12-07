import { currentPath, router } from "../router";

export function RouterDemo() {
  return (
    <div surface="sig-demo" rounded="lg" padding="1.25rem" stack gap="1rem">
      <p fontSize="xl" fontWeight="700">
        <code>{() => currentPath.get()}</code>
      </p>
      <p fontSize="sm" muted>
        The current path is a signal. The router updates it after <code>navigate</code> and the
        browser's <code>popstate</code>.
      </p>
      <div row centered gap="0.5rem">
        <button type="button" scale="sm" onClick={() => router.navigate("/examples")}>
          Open examples
        </button>
        <button type="button" scale="sm" onClick={() => router.navigate("/reference")}>
          Open reference
        </button>
        <button type="button" scale="sm" onClick={() => router.goBack()}>
          Back
        </button>
      </div>
    </div>
  );
}
