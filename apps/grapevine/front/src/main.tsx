import "@citrusworx/juiceui/styles";
import "@citrusworx/juiceui";
import "./generated/grapevine-theme.css";
import "./site.css";

import { effect, mount } from "@citrusworx/sigjs";
import { App } from "./App";
import { DocsPage } from "./pages/DocsPage";
import { ExamplesPage } from "./pages/ExamplesPage";
import { Home } from "./pages/Home";
import { NotFound } from "./pages/NotFound";
import { currentPath, router } from "./router";

const titles: Record<string, string> = {
  "/": "Grapevine — Provision DigitalOcean from a YAML file",
  "/docs": "Docs — Grapevine",
  "/examples": "Examples — Grapevine"
};

const root = document.getElementById("root");

if (!root) {
  throw new Error("Grapevine site root element was not found.");
}

effect(() => {
  document.title = titles[currentPath.get()] ?? "Page not found — Grapevine";
});

mount(<App />, root);

router
  .set("/", () => <Home />)
  .set("/docs", () => <DocsPage />)
  .set("/examples", () => <ExamplesPage />)
  .set("*", () => <NotFound />);

router.start();
