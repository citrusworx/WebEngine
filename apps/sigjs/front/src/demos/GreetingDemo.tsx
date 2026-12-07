import { Signal, memo } from "@citrusworx/sigjs";

export function GreetingDemo() {
  const name = Signal("");
  const greeting = memo(() => name.get().trim() || "there");

  return (
    <div surface="sig-demo" rounded="lg" padding="1.25rem" stack gap="1rem">
      <label stack gap="0.5rem">
        <span fontSize="sm" fontWeight="600" muted>
          Your name
        </span>
        <input
          type="text"
          value={() => name.get()}
          placeholder="Ada"
          autocomplete="off"
          onInput={(event: Event) => {
            name.set((event.currentTarget as HTMLInputElement).value);
          }}
        />
      </label>

      <p fontSize="xl" fontWeight="700">
        Hello, <strong>{() => greeting.get()}</strong>.
      </p>

      <p fontSize="sm" muted>
        <code>memo</code> caches the trimmed value. The input writes the signal; the greeting reads
        the derived value.
      </p>
    </div>
  );
}
