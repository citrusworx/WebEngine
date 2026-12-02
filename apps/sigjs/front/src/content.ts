export const installCode = `yarn add @citrusworx/sigjs @citrusworx/juiceui`;

export const compilerCode = `{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "@citrusworx/sigjs",
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler"
  }
}`;

export const mountCode = `import "@citrusworx/juiceui/styles";
import "./generated/my-theme.css";
import { mount } from "@citrusworx/sigjs";

mount(<App />, document.getElementById("root")!);`;

export const heroCode = `import { Signal, mount } from "@citrusworx/sigjs";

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

mount(<Counter />, document.getElementById("root")!);`;

export const signalCode = `const count = Signal(0);

count.get();      // read
count.set(1);     // write and notify every subscriber`;

export const memoCode = `const name = Signal("");
const greeting = memo(() => name.get().trim() || "there");

greeting.get();   // "there"`;

export const batchCode = `batch(() => {
  first.set("Ada");
  last.set("Lovelace");
});
// one effect flush, not two`;

export const jsxCode = `function Card(props: { title: string; children?: unknown }) {
  return (
    <section card stack gap="0.75rem">
      <h2>{props.title}</h2>
      {props.children}
    </section>
  );
}`;

export const listCode = `const items = Signal<string[]>(["First"]);
const list = <ul></ul> as HTMLUListElement;

effect(() => {
  list.replaceChildren(
    ...items.get().map((item) => <li>{item}</li>),
  );
});`;

export const effectCode = `effect(() => {
  const controller = new AbortController();

  fetch("/api/examples", { signal: controller.signal })
    .then((response) => response.json())
    .then((rows) => {
      body.textContent = String(rows.length);
    })
    .catch(() => undefined);

  return () => controller.abort();
});`;

export const routerCode = `const router = new SigRouter("#view");

router
  .set("/", Home)
  .set("/examples", Examples)
  .set("/learn/:topic", (params) => Lesson(params.topic ?? ""))
  .set("*", NotFound);

router.start();`;

export const bindCode = `import "@citrusworx/juiceui";
import { bind } from "@citrusworx/sigjs/juice";

const binding = bind(document.querySelector("[switch]")!, "switch");

binding.state.get(); // { checked: boolean }
binding.dispose();`;
