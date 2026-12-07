import type { SeedExample } from "../store/types.js";

export const seedExamples: SeedExample[] = [
  {
    id: "ex_counter",
    slug: "counter",
    title: "Live text from a signal",
    summary: "One signal, one function child, and two ordinary buttons.",
    language: "tsx",
    sort_order: 10,
    code: `import { Signal, mount } from "@citrusworx/sigjs";

function Counter() {
  const count = Signal(0);

  return (
    <section card stack gap="1rem">
      <h2>Count: {() => String(count.get())}</h2>
      <button type="button" onClick={() => count.set(count.get() + 1)}>
        Add one
      </button>
    </section>
  );
}

mount(<Counter />, document.getElementById("root")!);`
  },
  {
    id: "ex_memo",
    slug: "derived-greeting",
    title: "A derived greeting",
    summary: "memo caches a value derived from a field. No second signal.",
    language: "tsx",
    sort_order: 20,
    code: `import { Signal, effect, memo } from "@citrusworx/sigjs";

const name = Signal("");
const greeting = memo(() => name.get().trim() || "there");

const input = document.querySelector<HTMLInputElement>("#name")!;
const output = document.querySelector<HTMLOutputElement>("#greeting")!;

input.addEventListener("input", () => {
  name.set(input.value);
});

effect(() => {
  output.value = "Hello, " + greeting.get() + ".";
});`
  },
  {
    id: "ex_queue",
    slug: "queue",
    title: "A queue that rewrites its rows",
    summary: "Keep one container and replace its children from an effect.",
    language: "tsx",
    sort_order: 30,
    code: `import { Signal, effect } from "@citrusworx/sigjs";

const items = Signal<string[]>(["First"]);
const list = <ul></ul> as HTMLUListElement;

effect(() => {
  list.replaceChildren(
    ...items.get().map((item) => <li>{item}</li>),
  );
});`
  },
  {
    id: "ex_router",
    slug: "router",
    title: "Routes swap one region",
    summary: "Register factories so each visit gets fresh effects.",
    language: "ts",
    sort_order: 40,
    code: `import { SigRouter } from "@citrusworx/sigjs";

const router = new SigRouter("#view");

router
  .set("/", Home)
  .set("/examples", Examples)
  .set("/learn/:topic", (params) => Lesson(params.topic ?? ""))
  .set("*", NotFound);

router.start();`
  }
];
