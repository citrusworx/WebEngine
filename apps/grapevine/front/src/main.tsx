import "@citrusworx/juiceui/styles";
import "@citrusworx/juiceui";
import "./generated/grapevine-theme.css";
import "./site.css";

import { effect, mount } from "@citrusworx/sigjs";
import { catalog } from "virtual:docs";
import { updateSeo } from "../../../../scripts/site-seo/client";
import { App } from "./App";
import { DocsPage } from "./pages/DocsPage";
import { ExamplesPage } from "./pages/ExamplesPage";
import { Home } from "./pages/Home";
import { NotFound } from "./pages/NotFound";
import { currentPath, router } from "./router";

const docsTitle = "Docs \u2014 Grapevine";

const titles: Record<string, string> = {
  "/": "Grapevine \u2014 Provision DigitalOcean from a YAML file",
  "/docs": docsTitle,
  "/examples": "Examples \u2014 Grapevine"
};

const titleFor = (path: string): string => {
  if (path === "/docs" || path.startsWith("/docs/")) {
    return docsTitle;
  }
  return titles[path] ?? "Page not found \u2014 Grapevine";
};

const root = document.getElementById("root");

if (!root) {
  throw new Error("Grapevine site root element was not found.");
}

effect(() => {
  document.title = titleFor(currentPath.get());
  updateSeo(currentPath.get());
});

mount(<App />, root);

router
  .set("/", () => <Home />)
  .set("/docs", () => <DocsPage />)
  .set("/examples", () => <ExamplesPage />)
  .set("*", () => <NotFound />);

for (const id of Object.keys(catalog.pages)) {
  router.set(`/docs/${id}`, () => <DocsPage />);
}

router.start();
