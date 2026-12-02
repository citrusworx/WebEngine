import "@citrusworx/juiceui/styles";
import "./generated/trivia-royale-theme.css";
import "./generated/trivia-royale-theme-overrides.css";
import { mount } from "@citrusworx/sigjs";
import { App } from "./App";
import { PlaytestSignupsPage } from "./PlaytestSignupsPage";
import { PrivacyPage } from "./PrivacyPage";
import { ManualPage } from "./ManualPage";
import { TermsPage } from "./TermsPage";

const root = document.getElementById("root");

if (!root) {
  throw new Error("It's Not Trivial! root element was not found.");
}

const path = window.location.pathname.replace(/\/+$/, "") || "/";

const page =
  path === "/playtest-signups" ? <PlaytestSignupsPage /> :
  path === "/terms" ? <TermsPage /> :
  path === "/privacy" ? <PrivacyPage /> :
  path === "/manual" ? <ManualPage /> :
  <App />;

mount(page, root);
