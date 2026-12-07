import "@citrusworx/juiceui";
import { bindThemeSwitch } from "./theme-switch";
import "./docs.css";

const SETTINGS_PANEL = `<section stack gap="1" padding="1.5rem" surfaceTone="muted">
  <span badge>settings</span>
  <h2>Workspace notifications</h2>
  <p>Preferences panel using layout, form, and status primitives.</p>
  <div row wrap gap="1" space="between">
    <div stack gap="0.5rem">
      <h3>Channel defaults</h3>
      <p>Applied across every connected surface.</p>
    </div>
    <span badge>Operational</span>
  </div>
  <form stack gap="1" padding="1.5rem" surfaceTone="soft" borderStrength="soft" rounded="lg">
    <div field stack label>
      <label for="examples-email">Notification email</label>
      <input id="examples-email" type="email" scale="lg" rounded />
    </div>
    <div row wrap gap="1" space="between">
      <div stack gap="0.5rem">
        <span font="lato" fontWeight="700">Email notifications</span>
        <span badge>Enabled</span>
      </div>
      <button type="button" btn="outline" scale="sm" pressable rounded="sm">Configure</button>
    </div>
    <div stack gap="0.5rem">
      <span>Sync status</span>
      <div progress>
        <div progress-fill bgColor="freshgreen-600"></div>
      </div>
    </div>
  </form>
</section>`;

const live = document.querySelector<HTMLElement>("#examples-live");
if (live) {
  live.innerHTML = SETTINGS_PANEL;
}

const copyButton = document.querySelector<HTMLButtonElement>("[data-examples-copy]");
const copyStatus = document.querySelector<HTMLElement>("[data-examples-copy-status]");

copyButton?.addEventListener("click", async () => {
  if (!copyButton || !copyStatus) {
    return;
  }
  const previous = copyStatus.textContent;
  copyStatus.textContent = "Copying…";
  try {
    await navigator.clipboard.writeText(SETTINGS_PANEL);
    copyStatus.textContent = "Markup copied to clipboard.";
  } catch {
    copyStatus.textContent = "Copy failed — select the code panel manually.";
  }
  window.setTimeout(() => {
    copyStatus.textContent = previous ?? "";
  }, 2500);
});

bindThemeSwitch();
