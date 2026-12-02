import "@citrusworx/juiceui/styles";
import "@citrusworx/juiceui";
import "./generated/sigjs-theme.css";

import { effect, mount } from "@citrusworx/sigjs";
import { App } from "./App";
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

const titles: Record<string, string> = {
  "/": "Sig.js — Update the node, not the page",
  "/learn": "Learn — Sig.js",
  "/learn/signals": "Signals — Sig.js",
  "/learn/templating": "Templating — Sig.js",
  "/learn/effects": "Effects — Sig.js",
  "/learn/router": "Router — Sig.js",
  "/examples": "Examples — Sig.js",
  "/reference": "Reference — Sig.js"
};

const root = document.getElementById("root");

if (!root) {
  throw new Error("Sig.js site root element was not found.");
}

effect(() => {
  document.title = titles[currentPath.get()] ?? "Page not found — Sig.js";
});

mount(<App />, root);

router
  .set("/", () => <Home />)
  .set("/learn", () => <Learn />)
  .set("/learn/signals", () => <SignalsPage />)
  .set("/learn/templating", () => <TemplatingPage />)
  .set("/learn/effects", () => <EffectsPage />)
  .set("/learn/router", () => <RouterPage />)
  .set("/examples", () => <ExamplesPage />)
  .set("/reference", () => <ReferencePage />)
  .set("*", () => <NotFound />);

router.start();
