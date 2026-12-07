import "@citrusworx/juiceui/styles";
import "@citrusworx/juiceui";
import "./generated/sigjs-theme.css";

import { effect, mount } from "@citrusworx/sigjs";
import { catalog } from "virtual:docs";
import { updateSeo } from "../../../../scripts/site-seo/client";
import { App } from "./App";
import { DocsPage } from "./pages/DocsPage";
import { EffectsPage } from "./pages/EffectsPage";
import { ExamplesPage } from "./pages/ExamplesPage";
import { Home } from "./pages/Home";
import { Learn } from "./pages/Learn";
import { NotFound } from "./pages/NotFound";
import { ReferencePage } from "./pages/ReferencePage";
import { RouterPage } from "./pages/RouterPage";
import { SignalsPage } from "./pages/SignalsPage";
import { TemplatingPage } from "./pages/TemplatingPage";
import { currentPath, router } from "./router";

const docsTitle = "Docs \u2014 Sig.js";

const titles: Record<string, string> = {
  "/": "Sig.js \u2014 Update the node, not the page",
  "/learn": "Learn \u2014 Sig.js",
  "/learn/signals": "Signals \u2014 Sig.js",
  "/learn/templating": "Templating \u2014 Sig.js",
  "/learn/effects": "Effects \u2014 Sig.js",
  "/learn/router": "Router \u2014 Sig.js",
  "/docs": docsTitle,
  "/examples": "Examples \u2014 Sig.js",
  "/reference": "Reference \u2014 Sig.js"
};

const titleFor = (path: string): string => {
  if (path === "/docs" || path.startsWith("/docs/")) {
    return docsTitle;
  }
  return titles[path] ?? "Page not found \u2014 Sig.js";
};

const root = document.getElementById("root");

if (!root) {
  throw new Error("Sig.js site root element was not found.");
}

effect(() => {
  document.title = titleFor(currentPath.get());
  updateSeo(currentPath.get());
});

mount(<App />, root);

router
  .set("/", () => <Home />)
  .set("/learn", () => <Learn />)
  .set("/learn/signals", () => <SignalsPage />)
  .set("/learn/templating", () => <TemplatingPage />)
  .set("/learn/effects", () => <EffectsPage />)
  .set("/learn/router", () => <RouterPage />)
  .set("/docs", () => <DocsPage />)
  .set("/examples", () => <ExamplesPage />)
  .set("/reference", () => <ReferencePage />)
  .set("*", () => <NotFound />);

for (const id of Object.keys(catalog.pages)) {
  router.set(`/docs/${id}`, () => <DocsPage />);
}

router.start();
