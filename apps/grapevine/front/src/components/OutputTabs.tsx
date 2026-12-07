import { Signal } from "@citrusworx/sigjs";
import { Render, type Renderable } from "../render";

interface Tab {
  id: string;
  label: string;
  render: () => Renderable;
}

/**
 * Keyboard-accessible tabs. Roving tabindex, Arrow/Home/End navigation, and a
 * single live tabpanel. Used to switch the validate and plan output panels.
 */
export function OutputTabs(props: { label: string; tabs: Tab[] }) {
  const active = Signal(0);

  const onKey = (event: KeyboardEvent, index: number) => {
    let next = index;
    if (event.key === "ArrowRight") {
      next = (index + 1) % props.tabs.length;
    } else if (event.key === "ArrowLeft") {
      next = (index - 1 + props.tabs.length) % props.tabs.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = props.tabs.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    active.set(next);
    const list = (event.currentTarget as HTMLElement).parentElement;
    const target = list?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next];
    target?.focus();
  };

  return (
    <div stack gap="1rem">
      <div role="tablist" aria-label={props.label} row gap="0.5rem" wrap>
        {props.tabs.map((tab, index) => (
          <button
            type="button"
            role="tab"
            scale="sm"
            id={`tab-${tab.id}`}
            aria-controls={`panel-${tab.id}`}
            aria-selected={() => (active.get() === index ? "true" : "false")}
            tabindex={() => (active.get() === index ? "0" : "-1")}
            onClick={() => active.set(index)}
            onKeyDown={(event: KeyboardEvent) => onKey(event, index)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`panel-${props.tabs[active.get()].id}`}
        aria-labelledby={`tab-${props.tabs[active.get()].id}`}
      >
        <Render>{() => props.tabs[active.get()].render()}</Render>
      </div>
    </div>
  );
}
