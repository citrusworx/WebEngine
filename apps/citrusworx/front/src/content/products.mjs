/*
  Verified product register for the CitrusWorx site.

  Application-owned source of the claims the site may make. Every published
  entry is traceable to a workspace package.json and that package's own
  documentation in this repository.

  Publication model:

    classification: "library"     a published package, usable today
    classification: "development" a package in active development, usable with care
    RESEARCH[]                    investigations and proposed directions; never "available"
    VISION[]                      the company's stated long-term direction. A name in VISION is
                                  not a product claim and may appear only inside a region marked
                                  data-publication="research" or "planned".

  `docs`, `repo` and `npm` are verified locations, used to build links on the
  products and developers pages. A null means this repository has no such
  location; do not invent one.

  Status vocabulary is fixed; the page shows the words, never colour alone.
*/

export const STATUS_ORDER = [
  "Stable",
  "Stable core",
  "Alpha",
  "In development",
  "Early",
  "Scaffold",
  "Research"
];

/** Featured on the homepage. */
export const FEATURED_PRODUCT_ID = "webengine";

/** Major technologies, each given its own presentation on the homepage. */
export const PRODUCTS = [
  {
    id: "webengine",
    name: "WebEngine",
    version: "0.3.0",
    npmVersion: "0.3.2",
    classification: "development",
    category: "Orchestration",
    status: "Scaffold",
    statusDetail: "Stores a blueprint, environment and manifest; orchestration is being built",
    summary:
      "The engine that owns sequence while the libraries own capability: describe an application, compose it, deploy it, operate it.",
    notThis: "Not a working kernel, and not a CLI that scaffolds an application.",
    docs: "docs/webengine",
    repo: "engines/webengine",
    npm: "@citrusworx/webengine",
    href: "/webengine/",
    symbol: "cw-architecture"
  },
  {
    id: "juice",
    name: "Juice",
    version: "2.0.0",
    classification: "library",
    category: "Presentation",
    status: "Stable core",
    statusDetail: "Forms and navigation Emerging",
    summary:
      "Attribute-first styling. Structure lives in the markup, identity lives in a theme.",
    notThis: "Not a utility-class framework, and not a component library.",
    docs: "docs/juice",
    repo: "libraries/juice",
    npm: "@citrusworx/juiceui",
    href: "/products/#juice",
    symbol: "cw-juice"
  },
  {
    id: "sigjs",
    name: "Sig.js",
    version: "2.0.0",
    classification: "library",
    category: "Reactivity",
    status: "Stable",
    statusDetail: "Signals, JSX to DOM, client router",
    summary:
      "Updates the DOM a node at a time. Signals hold values; effects write the nodes that read them.",
    notThis: "Not a component framework, and it does not ship server rendering.",
    docs: "docs/sigjs",
    repo: "libraries/sig",
    npm: "@citrusworx/sigjs",
    href: "/products/#sigjs",
    symbol: "cw-sigjs"
  },
  {
    id: "seltzer",
    name: "Seltzer",
    version: "0.11.0",
    npmVersion: "0.12.1",
    classification: "library",
    category: "Services",
    status: "Stable core",
    statusDetail: "HTTP client Emerging",
    summary:
      "A structured Node HTTP runtime: object routes, response data and a named request pipeline.",
    notThis: "Not a framework and not a hosting product; you run it yourself.",
    docs: "docs/seltzer",
    repo: "libraries/seltzer",
    npm: "@citrusworx/seltzer",
    href: "/products/#seltzer",
    symbol: "cw-seltzer"
  },
  {
    id: "nectarine",
    name: "Nectarine",
    version: "0.6.0",
    npmVersion: "0.8.0",
    classification: "development",
    category: "Data",
    status: "Alpha",
    statusDetail: "Hostable alpha",
    summary:
      "Models, schemas and queries in YAML, compiled to SQL with database adapters.",
    notThis: "Not a server, and not a migration service.",
    docs: "docs/nectarine",
    repo: "libraries/nectarine",
    npm: "@citrusworx/nectarine",
    href: "/products/#nectarine",
    symbol: "cw-nectarine"
  },
  {
    id: "grapevine",
    name: "GrapeVine",
    version: "0.4.0",
    classification: "development",
    category: "Infrastructure",
    status: "In development",
    statusDetail: "DigitalOcean adapter",
    summary:
      "Provisioning described in YAML or TypeScript and applied in dependency order.",
    notThis: "Not multi-cloud, and not a control panel.",
    docs: "docs/grapevine",
    repo: "libraries/grapevine",
    npm: "@citrusworx/grapevine",
    href: "/products/#grapevine",
    symbol: "cw-grapevine"
  },
  {
    id: "kiwipress",
    name: "KiwiPress",
    version: "0.5.0",
    npmVersion: "1.0.2",
    classification: "development",
    category: "Content",
    status: "In development",
    statusDetail: "WordPress REST client and CMS",
    summary:
      "Hides WordPress query quirks behind domain objects, then transfers content into a Nectarine-shaped store.",
    notThis: "Not a hosted CMS, and not a WordPress replacement.",
    docs: "docs/kiwipress",
    repo: "packages/kiwipress",
    npm: "@citrusworx/kiwipress",
    href: "/products/#kiwipress",
    symbol: "cw-kiwipress"
  }
];

/** Compact directory of supporting packages. */
export const SUPPORTING = [
  {
    id: "types",
    name: "Types",
    version: "0.2.0",
    classification: "library",
    category: "Contracts",
    status: "Stable core",
    statusDetail: "Shared TypeScript shapes",
    summary: "The vocabulary the stack agrees on: project, blueprint, environment, deployment.",
    notThis: "Not a runtime and not a validator.",
    docs: "docs/types",
    repo: "libraries/types",
    npm: "@citrusworx/types",
    href: "/products/#types",
    symbol: "cw-architecture"
  },
  {
    id: "dns",
    name: "DNS",
    version: "0.1.0",
    classification: "development",
    category: "Infrastructure",
    status: "Early",
    statusDetail: "Registrar abstraction",
    summary: "One interface for a registrar, with vendor quirks kept in adapters.",
    notThis: "Not a nameserver and not a DNS hosting panel.",
    docs: "docs/dns",
    repo: "libraries/dns",
    npm: "@citrusworx/dns",
    href: "/products/#dns",
    symbol: "cw-grapevine"
  },
  {
    id: "stenzil",
    name: "Stenzil",
    version: "0.1.0",
    classification: "development",
    category: "Templates",
    status: "Early",
    statusDetail: "Parser only; code generation is not written",
    summary: "A template-language front end: source to tokens, then to a typed AST.",
    notThis: "Not a template runtime, theme engine, or Juice replacement.",
    docs: "docs/stenzil",
    repo: "libraries/stenzil",
    npm: "@citrusworx/stenzil",
    href: "/products/#stenzil",
    symbol: "cw-juice"
  },
  {
    id: "sugar",
    name: "Sugar",
    version: "0.3.2",
    npmVersion: "0.3.1",
    classification: "development",
    category: "Tooling",
    status: "In development",
    statusDetail: "Visual blueprint editor",
    summary: "A visual, node-based editor for creating and managing blueprints.",
    notThis: "Not a hosted service.",
    docs: null,
    repo: "tooling/sugar",
    npm: "@citrusworx/sugar",
    href: "/products/#sugar",
    symbol: "cw-research-engines"
  }
];

/** Every published package, in catalog order. */
export const CATALOG = [
  PRODUCTS.find((product) => product.id === "webengine"),
  PRODUCTS.find((product) => product.id === "juice"),
  PRODUCTS.find((product) => product.id === "sigjs"),
  PRODUCTS.find((product) => product.id === "seltzer"),
  PRODUCTS.find((product) => product.id === "nectarine"),
  PRODUCTS.find((product) => product.id === "grapevine"),
  PRODUCTS.find((product) => product.id === "kiwipress"),
  ...SUPPORTING
];

/** Investigations and proposed directions. None of these is available. */
export const RESEARCH = [
  {
    title: "Declarative software engineering",
    state: "Investigation",
    note: "How far structure can live in markup and contracts before behavior must become imperative.",
    symbol: "cw-declarative"
  },
  {
    title: "Application engines",
    state: "Investigation",
    note: "Owning sequence rather than capability — the boundary WebEngine is being designed around.",
    symbol: "cw-research-engines"
  },
  {
    title: "Local-first computing",
    state: "Proposed direction",
    note: "Data that stays on the machine that produced it, with synchronization as an explicit choice.",
    symbol: "cw-research-local"
  },
  {
    title: "Artificial intelligence",
    state: "Proposed direction",
    note: "Models as an optional engineering interface, never a runtime dependency of the product.",
    symbol: "cw-research-ai"
  },
  {
    title: "Developer tooling",
    state: "Investigation",
    note: "Editors and pipelines that keep a codebase legible to its next maintainer."
  },
  {
    title: "Personal infrastructure",
    state: "Proposed direction",
    note: "Provisioning one person can read, understand and reverse."
  },
  {
    title: "Native application development",
    state: "Proposed direction",
    note: "Sharing contracts across web and native surfaces without sharing a framework."
  },
  {
    title: "Embedded computing",
    state: "Proposed direction",
    note: "When the same declarative contracts can describe a device as well as a page.",
    symbol: "cw-research-embedded"
  }
];

/**
 * The company's stated long-term direction. These names are part of the vision
 * and may be discussed as direction, never as products. They are permitted only
 * inside a `data-publication="research"` or `data-publication="planned"` region.
 */
export const VISION = [
  "Kiwi Engine",
  "KiwiSys",
  "MEDIAM",
  "KiwiAI",
  "KiwiHome",
  "Citrode",
  "Pulse",
  "Registry",
  "Pulp",
  "Kiwichat",
  "Kiwimail",
  "Webstore"
];

/**
 * Journal model. No article exists in this repository, so `published` is empty
 * and the journal page says so. The shape below is what the page and the checks
 * expect once writing exists; it is not content.
 */
export const JOURNAL = {
  published: [],
  plannedCategories: ["Architecture notes", "Release notes", "Investigations", "Field reports"],
  /** Every future entry must carry these fields; check-content enforces it. */
  requiredFields: ["slug", "title", "publishedAt", "category", "summary"],
  /** Collections the index is built to render. */
  collections: ["featured", "architecture", "releases", "investigations", "field-reports"]
};

/** GitHub locations used by links. Verified against the repository layout. */
export const GITHUB = {
  repository: "https://github.com/citrusworx/WebEngine",
  tree: (path) => `https://github.com/citrusworx/WebEngine/tree/master/${path}`,
  file: (path) => `https://github.com/citrusworx/WebEngine/blob/master/${path}`,
  issues: "https://github.com/citrusworx/WebEngine/issues",
  npm: (name) => `https://www.npmjs.com/package/${name}`
};
