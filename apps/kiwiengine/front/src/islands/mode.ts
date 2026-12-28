const STORAGE_KEY = "kiwiengine-theme";
const LIGHT_THEME = "kiwiengine";
const DARK_THEME = "kiwiengine-dark";

type Mode = "light" | "dark";

function readStoredMode(): Mode | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

function storeMode(mode: Mode): void {
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // Private browsing or a blocked storage partition: the choice simply does not persist.
  }
}

function activeMode(): Mode {
  return document.documentElement.getAttribute("theme") === DARK_THEME ? "dark" : "light";
}

/**
 * Applies a mode to the document and to every toggle button.
 *
 * The pre-paint inline script in partials/head-common.html has already set the
 * theme attribute; this function keeps the control truthful and reveals it.
 * Buttons ship `hidden` so a control that needs JavaScript never appears
 * without it.
 */
function apply(mode: Mode): void {
  document.documentElement.setAttribute("theme", mode === "dark" ? DARK_THEME : LIGHT_THEME);

  for (const button of document.querySelectorAll<HTMLButtonElement>("[data-mode-toggle]")) {
    button.setAttribute("aria-pressed", String(mode === "dark"));
    // The label names the action, so it changes with the mode rather than
    // staying a static "Dark theme".
    const label = mode === "dark" ? "Switch to light theme" : "Switch to dark theme";
    button.setAttribute("aria-label", label);
    button.setAttribute("title", label);
    button.hidden = false;
  }
}

export function bindModeSwitch(): void {
  const systemDark = matchMedia("(prefers-color-scheme: dark)");
  apply(readStoredMode() ?? (systemDark.matches ? "dark" : "light"));

  for (const button of document.querySelectorAll<HTMLButtonElement>("[data-mode-toggle]")) {
    button.addEventListener("click", () => {
      const next: Mode = activeMode() === "dark" ? "light" : "dark";
      storeMode(next);
      apply(next);
    });
  }

  systemDark.addEventListener("change", (event) => {
    if (readStoredMode() === null) {
      apply(event.matches ? "dark" : "light");
    }
  });
}
