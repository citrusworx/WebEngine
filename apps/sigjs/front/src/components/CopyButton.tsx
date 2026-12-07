import { Signal, effect } from "@citrusworx/sigjs";

export function CopyButton(props: { text: string }) {
  const status = Signal<"idle" | "copied" | "failed">("idle");
  let timer: number | undefined;

  effect(() => {
    return () => {
      if (timer !== undefined) {
        window.clearTimeout(timer);
      }
    };
  });

  const copy = () => {
    if (!navigator.clipboard) {
      status.set("failed");
      return;
    }

    void navigator.clipboard.writeText(props.text).then(
      () => {
        status.set("copied");
        if (timer !== undefined) {
          window.clearTimeout(timer);
        }
        timer = window.setTimeout(() => status.set("idle"), 1600);
      },
      () => status.set("failed")
    );
  };

  return (
    <button type="button" scale="sm" onClick={copy}>
      {() => {
        const value = status.get();
        return value === "copied" ? "Copied" : value === "failed" ? "Copy failed" : "Copy";
      }}
    </button>
  );
}
