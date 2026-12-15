/**
 * Juice demonstration control.
 *
 * Toggles one verified attribute on the rendered component and keeps the
 * displayed source in step with it, so the listing cannot disagree with what is
 * on screen. The control ships `hidden` and is revealed here.
 */

const TONES = ["soft", "strong"] as const;

export function bindJuiceDemo(): void {
  const target = document.querySelector<HTMLElement>("#juice-demo article");
  const source = document.querySelector<HTMLElement>("#juice-demo-source");
  const button = document.querySelector<HTMLButtonElement>("[data-demo-tone]");
  const state = document.querySelector<HTMLElement>("[data-demo-state]");

  if (!target || !button || !state) {
    return;
  }

  const current = () => (target.getAttribute("surfaceTone") === "soft" ? "soft" : "strong");

  const render = () => {
    const value = current();
    state.textContent = `surfaceTone="${value}"`;
    if (source?.textContent) {
      source.textContent = source.textContent.replace(
        /surfaceTone="(soft|strong)"/,
        `surfaceTone="${value}"`
      );
    }
  };

  button.addEventListener("click", () => {
    target.setAttribute("surfaceTone", current() === "soft" ? TONES[1] : TONES[0]);
    render();
  });

  render();
  button.hidden = false;
}
