import { Signal } from "@citrusworx/sigjs";

type CopyState = "idle" | "copied" | "failed";

export function CopyButton(props: { text: string; label?: string }) {
  const status = Signal<CopyState>("idle");
  let timer: number | undefined;

  const copy = () => {
    if (!navigator.clipboard) {
      status.set("failed");
      return;
    }
    void navigator.clipboard.writeText(props.text).then(
      () => {
        status.set("copied");
        if (timer !== undefined) window.clearTimeout(timer);
        timer = window.setTimeout(() => status.set("idle"), 1800);
      },
      () => status.set("failed")
    );
  };

  return (
    <button type="button" scale="sm" onClick={copy}>
      {() => {
        const value = status.get();
        if (value === "copied") return "Copied";
        if (value === "failed") return "Copy failed — select the panel";
        return props.label ?? "Copy";
      }}
    </button>
  );
}
