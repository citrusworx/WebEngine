/*
  Verified product register for the CitrusWorx site.

  This is the application-owned source of claims the homepage and the product
  pages are allowed to make. Every entry is traceable to a package manifest and
  that package's own documentation in this repository.

  Rules:
    - `version` comes from the workspace package.json, never from docs/status.json.
    - `status` uses a fixed vocabulary; the page shows the words, not a colour.
    - `notThis` states what the package does not do, where its own docs say so.
    - Anything without code and docs in this repository does not appear here.
      Research directions live in `RESEARCH`, which makes no availability claim.

  `scripts/check-content.mjs` verifies the rendered homepage against this file.
*/

/** Fixed status vocabulary. Order matters: most to least complete. */
export const STATUS_ORDER = [
  "Stable",
  "Stable core",
  "Alpha",
  "In development",
  "Early",
  "Scaffold",
  "Research"
];

export const PRODUCTS = [
  {
    id: "juice",
    name: "Juice",
    version: "2.0.0",
    category: "Presentation",
    status: "Stable core",
    statusDetail: "Forms and navigation are Emerging",
    summary:
      "Attribute-first styling. Structure lives in the markup, identity lives in a theme.",
    notThis: "Not a utility-class framework and not a component library.",
    href: "/products/#juice"
  },
  {
    id: "sigjs",
    name: "Sig.js",
    version: "2.0.0",
    category: "Reactivity",
    status: "Stable",
    statusDetail: "Signals, JSX to DOM, client router",
    summary:
      "Updates the DOM a node at a time. Signals hold values; effects write the nodes that read them.",
    notThis: "Not a component framework, and it does not ship server rendering.",
    href: "/products/#sigjs"
  },
  {
    id: "seltzer",
    name: "Seltzer",
    version: "0.11.0",
    category: "Services",
    status: "Stable core",
    statusDetail: "HTTP client is Emerging",
    summary:
      "A structured Node HTTP runtime: object routes, response data, and a named request pipeline.",
    notThis: "Not a framework and not a server product; you host it yourself.",
    href: "/products/#seltzer"
  },
  {
    id: "nectarine",
    name: "Nectarine",
    version: "0.6.0",
    category: "Data",
    status: "Alpha",
    statusDetail: "Hostable alpha",
    summary:
      "Models, schemas and queries in YAML, compiled to SQL with database adapters.",
    notThis: "Not a server and not a migration service.",
    href: "/products/#nectarine"
  },
  {
    id: "grapevine",
    name: "GrapeVine",
    version: "0.4.0",
    category: "Infrastructure",
    status: "In development",
    statusDetail: "DigitalOcean adapter",
    summary:
      "Provisioning described in YAML or TypeScript and applied in dependency order.",
    notThis: "Not multi-cloud, and not a control panel.",
    href: "/products/#grapevine"
  },
  {
    id: "kiwipress",
    name: "KiwiPress",
    version: "0.5.0",
    category: "Content",
    status: "In development",
    statusDetail: "WordPress REST client and CMS",
    summary:
      "Hides WordPress query quirks behind domain objects, then transfers content into a Nectarine-shaped store.",
    notThis: "Not a hosted CMS, and not a WordPress replacement.",
    href: "/products/#kiwipress"
  },
  {
    id: "stenzil",
    name: "Stenzil",
    version: "0.1.0",
    category: "Templates",
    status: "Early",
    statusDetail: "Parser only; code generation is not written",
    summary: "A template-language front end: source to tokens, then to a typed AST.",
    notThis: "Not a template runtime, theme engine, or Juice replacement.",
    href: "/products/#stenzil"
  },
  {
    id: "types",
    name: "Types",
    version: "0.2.0",
    category: "Contracts",
    status: "Stable core",
    statusDetail: "Shared TypeScript shapes",
    summary:
      "The vocabulary the stack agrees on: project, blueprint, environment, deployment.",
    notThis: "Not a runtime and not a validator.",
    href: "/products/#types"
  },
  {
    id: "dns",
    name: "DNS",
    version: "0.1.0",
    category: "Infrastructure",
    status: "Early",
    statusDetail: "Registrar abstraction",
    summary: "One interface for talking to a registrar, with vendor quirks kept in adapters.",
    notThis: "Not a nameserver and not a DNS hosting panel.",
    href: "/products/#dns"
  },
  {
    id: "webengine",
    name: "WebEngine",
    version: "0.3.0",
    category: "Orchestration",
    status: "Scaffold",
    statusDetail: "Stores blueprint, environment and manifest; lifecycle methods are stubs",
    summary:
      "The intended glue that owns sequence across the libraries: build, secure, deploy, watch.",
    notThis: "Not a working kernel and not a CLI that scaffolds an application.",
    href: "/webengine/"
  }
];

/** The featured technology on the homepage. */
export const FEATURED_PRODUCT_ID = "webengine";

/**
 * Research directions. These are investigations, not products. `state` is
 * either "Investigation" or "Proposed direction"; neither implies availability.
 */
export const RESEARCH = [
  {
    title: "Declarative software engineering",
    state: "Investigation",
    note: "How far structure can live in markup and contracts before behaviour has to become imperative."
  },
  {
    title: "Application engines",
    state: "Investigation",
    note: "Owning sequence rather than capability: the boundary WebEngine is being designed around."
  },
  {
    title: "Local-first computing",
    state: "Proposed direction",
    note: "Data that stays on the machine that produced it, with sync as an explicit choice."
  },
  {
    title: "Personal infrastructure",
    state: "Proposed direction",
    note: "Provisioning that one person can read, understand, and reverse."
  },
  {
    title: "Developer tooling",
    state: "Investigation",
    note: "Editors and pipelines that keep a codebase legible to its next maintainer."
  },
  {
    title: "Artificial intelligence",
    state: "Proposed direction",
    note: "Models as an optional engineering interface, never a runtime dependency of the product."
  },
  {
    title: "Native application development",
    state: "Proposed direction",
    note: "Sharing contracts across web and native surfaces without sharing a framework."
  },
  {
    title: "Embedded computing",
    state: "Proposed direction",
    note: "When the same declarative contracts can describe a device as well as a page."
  }
];

/** Journal state. No articles exist yet; the homepage must not invent any. */
export const JOURNAL = {
  published: [],
  plannedCategories: ["Architecture notes", "Release notes", "Investigations", "Field reports"]
};
