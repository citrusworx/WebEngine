import { Signal, effect } from "@citrusworx/sigjs";

export function DisclosureDemo() {
  const open = Signal(false);

  const notes = (
    <aside
      id="sig-shift-notes"
      surface="sig-demo"
      rounded="md"
      padding="1rem"
      stack
      gap="0.5rem"
      hidden
    >
      <h3>Shift notes</h3>
      <p>Hand off at 18:00. Do not restart the ingest workers from this desk.</p>
    </aside>
  ) as HTMLElement;

  const toggle = (
    <button
      type="button"
      aria-expanded="false"
      aria-controls="sig-shift-notes"
      onClick={() => open.set(!open.get())}
    >
      Show notes
    </button>
  ) as HTMLButtonElement;

  effect(() => {
    const value = open.get();
    notes.hidden = !value;
    toggle.textContent = value ? "Hide notes" : "Show notes";
    toggle.setAttribute("aria-expanded", String(value));
  });

  return (
    <div surface="sig-demo" rounded="lg" padding="1.25rem" stack gap="1rem">
      <div row>{toggle}</div>
      {notes}
      <p fontSize="sm" muted>
        The panel exists from the first paint. <code>effect</code> flips <code>hidden</code> and
        writes <code>aria-expanded</code>.
      </p>
    </div>
  );
}
