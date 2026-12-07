import "@citrusworx/juiceui/styles";
import "@citrusworx/juiceui";
import "./generated/seltzer-theme.css";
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

const docsTitle = "Docs \u2014 Seltzer";

const titles: Record<string, string> = {
  "/": "Seltzer \u2014 Small Node HTTP runtime",
  "/docs": docsTitle,
  "/examples": "Examples \u2014 Seltzer"
};

const titleFor = (path: string): string => {
  if (path === "/docs" || path.startsWith("/docs/")) {
    return docsTitle;
  }
  return titles[path] ?? "Page not found \u2014 Seltzer";
};

const root = document.getElementById("root");
if (!root) throw new Error("Seltzer site root element was not found.");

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
