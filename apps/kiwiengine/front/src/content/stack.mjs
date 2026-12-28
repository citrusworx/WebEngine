/*
  The verified WebEngine stack register.

  This file carries the manifest path (`repo`) but no version: versions are
  resolved from each workspace `package.json` by `front/scripts/versions.mjs` at
  build time. Nothing here is hand-copied, so a release cannot leave the site
  behind. Do not read `docs/status.json` for versions; it is the generated
  matrix the drift table compares.

  Maturity labels are editorial, not generated. `check-content.mjs` enforces
  the fixed vocabulary below, so a new label is a deliberate content decision:

    Stable, Stable core, Emerging, Alpha, Active development,
    Early scaffold, Early implementation

  `tier` groups the homepage: five core libraries, three supporting libraries,
  and one package that is linked out. KiwiPress has no `/kiwipress/` route and
  is never duplicated as a library card. Its own site is the external target.

  `path` is the intended route under web.kiwiengine.org. Phase 2 still builds
  none of those routes; the route table carries them as `built: false`.
*/

export const ENGINE = {
  id: "webengine",
  name: "WebEngine",
  package: "@citrusworx/webengine",
  role: "Sequence",
  maturity: "Early scaffold",
  stage: "Early scaffold",
  repo: "engines/webengine",
  npm: "@citrusworx/webengine",
  docs: "docs/webengine/README.md",
  detail: {
    summary:
      "A local kernel that loads the project config, resolves the module graph and runs scaffold, bootstrap and health. The infrastructure stages are stubs.",
    does:
      "init() searches upward for kiwi.config.toml, loads and validates it, computes the module closure, topologically sorts it, and runs scaffold, bootstrap and health in dependency order. The registry covers core, web, native, embedded and nectarine. parse handles JSON, YAML and TOML. Nectarine operations map onto Seltzer routes, and teardown shuts the kernel down.",
    doesNot:
      "buildEnvironment(), buildApplication(), secureEnvironment(), deployApplication(), monitorApplication(), scaleApplication(), killApplication() and cleanupEnvironment() all return resolved promises. No CLI, provisioning, firewall, DNS record or deployment exists. There is no sys module.",
    maturityNote:
      "Early scaffold: the local kernel runs and is tested; no infrastructure is provisioned, deployed or secured.",
    docs: "docs/webengine/README.md"
  }
};

export const STACK = [
  {
    id: "juice",
    name: "Juice",
    package: "@citrusworx/juiceui",
    role: "Presentation",
    maturity: "Stable core",
    tier: "core",
    path: "/juice/",
    repo: "libraries/juice",
    npm: "@citrusworx/juiceui",
    external: null,
    linkedOut: false,
    detail: {
      title: "Juice — WebEngine",
      description:
        "Juice is attribute-first styling for WebEngine: structure in the markup, identity in a generated theme. Stable core, editorial label.",
      summary:
        "Attribute-first styling: structure lives in the markup and identity lives in a generated theme.",
      does:
        "Juice provides layout primitives such as stack, row, grid and gap; surface hooks such as card, panel, hero and cta; and a CSS-first consumption path. Themes are generated from YAML, and an application can own its theme instead of waiting for a library theme.",
      doesNot:
        "Juice is not a utility-class library, a component runtime, or a behavior layer. The optional JavaScript entrypoint auto-enhances the runtimes Juice ships; a CSS-only page does not need it. This site uses Juice for structure and its own generated theme for identity.",
      dependencies:
        "The manifest declares a dependency on @citrusworx/sigjs ^2.0.0. That is the only CitrusWorx dependency.",
      maturityNote:
        "Stable core is an editorial label. The manifest and the published package are the version facts; the label is a maintenance judgement, not a release gate.",
      docs: "docs/juice/README.md",
      site: null,
      snippets: [
        {
          label: "Install and import",
          partial: "quickstart-install.txt",
          source: "apps/juice/getting-started.html"
        },
        {
          label: "Compose in markup",
          partial: "quickstart-markup.txt",
          source: "docs/juice/README.md"
        }
      ]
    }
  },
  {
    id: "sigjs",
    name: "Sig.js",
    package: "@citrusworx/sigjs",
    role: "Reactivity",
    maturity: "Stable",
    tier: "core",
    path: "/sigjs/",
    repo: "libraries/sig",
    npm: "@citrusworx/sigjs",
    external: null,
    linkedOut: false,
    detail: {
      title: "Sig.js — WebEngine",
      description:
        "Sig.js is signals, a JSX-to-DOM runtime and a client router for the nodes that read a value. Stable, editorial label.",
      summary:
        "Signals, a JSX-to-DOM runtime and a client router that update the nodes which read a value.",
      does:
        "Signals hold values. Effects and JSX getters write the nodes that read them. The library also provides mount, disposeTree, batching, memo, and a client router with exact paths, :param segments and a wildcard. The rest of the page is created once and left alone.",
      doesNot:
        "It is not a component runtime with a virtual DOM, not a server renderer, and not a form library. It does not ship widgets, hydration, error boundaries, or DevTools. A live style object does not apply CSS; a style string does. bindList and ListItem are experimental.",
      dependencies:
        "No runtime dependencies. The manifest declares an optional peer on @citrusworx/juiceui (>=0.9.1 <3) for the Juice adapter; the core signal and DOM runtime do not require Juice.",
      maturityNote:
        "Stable is an editorial label. The docs describe the 1.0.0 cut as stable while the workspace manifest has moved on; use the manifest for the version and the API reference for behavior. bindList and ListItem remain experimental.",
      docs: "docs/sigjs/README.md",
      site: null
    }
  },
  {
    id: "seltzer",
    name: "Seltzer",
    package: "@citrusworx/seltzer",
    role: "Services",
    maturity: "Stable core",
    tier: "core",
    path: "/seltzer/",
    repo: "libraries/seltzer",
    npm: "@citrusworx/seltzer",
    external: null,
    linkedOut: false,
    detail: {
      title: "Seltzer — WebEngine",
      description:
        "Seltzer is a structured Node HTTP runtime with object routes, ResponseData handlers and a named request pipeline. Stable core, editorial label.",
      summary:
        "A structured Node HTTP runtime with object routes, ResponseData handlers and a named request pipeline.",
      does:
        "Seltzer registers { method, path, handler, contract? } routes, parses JSON bodies, matches static and :param paths, runs named stages (parse, context, route, validate, handle, response, send), checks .required body fields, and writes the socket from ResponseData. A sibling client wraps fetch. generateRoutes maps an ApiOperation[] list onto the same routes.",
      doesNot:
        "It is not Express and not a middleware stack. It has no app.use, no built-in HTTPS listen, no form or multipart parsing, no templating, sessions, cookies, static files, ORM, or client retries. Streaming responses and WebSockets are not shipped. A host mounts TLS with https.createServer(tlsOptions, app.handler()).",
      dependencies:
        "No runtime dependencies. The workspace manifest requires Node 24+. The changelog removed the deprecated handler(config) alias in 0.12.0 (use app.adapter(config)) and raised the runtime floor to Node 24+ in 0.13.0. The published npm version can lag the source tree.",
      maturityNote:
        "Stable core is an editorial label. The workspace version and the shipped pipeline are real; the published npm version can lag the source tree.",
      docs: "docs/seltzer/README.md",
      site: null,
      snippets: [
        {
          label: "Hello world",
          partial: "snippets/seltzer-hello.txt",
          source: "docs/seltzer/README.md"
        }
      ]
    }
  },
  {
    id: "nectarine",
    name: "Nectarine",
    package: "@citrusworx/nectarine",
    role: "Data",
    maturity: "Alpha",
    tier: "core",
    path: "/nectarine/",
    repo: "libraries/nectarine",
    npm: "@citrusworx/nectarine",
    external: null,
    linkedOut: false,
    detail: {
      title: "Nectarine — WebEngine",
      description:
        "Nectarine compiles YAML models and named queries to SQL with PostgreSQL, MySQL and MongoDB adapters. Alpha, editorial label.",
      summary:
        "Models, schemas and named queries written in YAML, compiled to SQL with database adapters.",
      does:
        "Nectarine loads nectarine.config.yaml, reads schema, query and API YAML per resource, compiles named SELECT, INSERT, UPDATE and DELETE statements plus CREATE TABLE and versioned ALTER from schema and migration YAML, and supplies PostgreSQL, MySQL and MongoDB adapters. Seltzer is the documented HTTP host.",
      doesNot:
        "Nectarine does not start a server. The query compiler does not support LIMIT, joins or GROUP BY. Schema relationships metadata does not load related rows. There is no CMS, Store or Banking pack, no GraphQL generator, no authorization system, no caching layer and no audit log. Auto-wiring Seltzer routes from API YAML is the next engine step, not a shipped behavior. Validation with Zod is planned on the hosted path.",
      dependencies:
        "Depends on js-yaml. Declares optional peer adapters mongodb ^7.0.0, mysql2 ^3.0.0 and pg ^8.0.0. It does not depend on Seltzer; Seltzer is the host the docs recommend.",
      maturityNote:
        "Alpha is the editorial label. The workspace version is current; the docs version prose is older. Treat the adapters and YAML compiler as usable but not API-frozen.",
      docs: "docs/nectarine/README.md",
      site: null
    }
  },
  {
    id: "grapevine",
    name: "GrapeVine",
    package: "@citrusworx/grapevine",
    role: "Infrastructure",
    maturity: "Active development",
    tier: "core",
    path: "/grapevine/",
    repo: "libraries/grapevine",
    npm: "@citrusworx/grapevine",
    external: null,
    linkedOut: false,
    detail: {
      title: "GrapeVine — WebEngine",
      description:
        "GrapeVine describes DigitalOcean resources in YAML or TypeScript and creates them in dependency order. Active development, editorial label.",
      summary:
        "DigitalOcean resources described in YAML or TypeScript and created in dependency order.",
      does:
        "GrapeVine validates a config with Zod, hoists blueprint documents into resources, normalizes convenience sections, and applies resources in a fixed order through the DigitalOcean API. It ships a grape CLI (validate, plan, apply, destroy, status, catalog, offerings, telemetry), typed create functions, SSH key generation, and a resource catalog.",
      doesNot:
        "DigitalOcean only. No AWS, GCP, Azure or Linode adapter. No state file, no drift detection and no full update or reconcile. Re-applying the same file issues another create. There is no live dry-run and no GUI in this package. It does not deploy a Node application onto a droplet.",
      dependencies:
        "Depends on @citrusworx/types, axios, commander, js-yaml, sshpk and zod. The types dependency is declared; the docs say it is unused in src today.",
      maturityNote:
        "Active development is the editorial label. The workspace version is current; the docs version prose is older. The create path is real; the API is not frozen.",
      docs: "docs/grapevine/README.md",
      site: null
    }
  },
  {
    id: "types",
    name: "Types",
    package: "@citrusworx/types",
    role: "Contracts",
    maturity: "Stable core",
    tier: "supporting",
    path: "/types/",
    repo: "libraries/types",
    npm: "@citrusworx/types",
    external: null,
    linkedOut: false,
    detail: {
      title: "Types — WebEngine",
      description:
        "Types is the shared TypeScript vocabulary for project, blueprint, environment and deployment. Stable core, editorial label.",
      summary:
        "The shared TypeScript vocabulary for project, blueprint, environment and deployment.",
      does:
        "Types defines the public contracts Blueprint, DeploymentManifest, Environment, Project, Server and Domain, plus the Environment enum. WebEngine's constructor stores the three contracts, so the engine and its consumers agree on field names. Subpath exports exist for environment and deployment-manifest.",
      doesNot:
        "It is not a runtime, a Zod schema layer, a config file format, a module registry, or a validator. It does not load kiwi.config.toml, resolve module names to implementations, or check values at runtime. Module, Extension, Service, Database, CloudProvider and ServerStatus exist in source but are not re-exported from the package entry today.",
      dependencies:
        "No dependencies. WebEngine declares a dependency on Types; Types does not depend on WebEngine.",
      maturityNote:
        "Stable core is an editorial label. The public entrypoint has been narrow and consistent; the label does not promise that every source file is exported.",
      docs: "docs/types/README.md",
      site: null
    }
  },
  {
    id: "dns",
    name: "DNS",
    package: "@citrusworx/dns",
    role: "Infrastructure",
    maturity: "Early implementation",
    tier: "supporting",
    path: "/dns/",
    repo: "libraries/dns",
    npm: "@citrusworx/dns",
    external: null,
    linkedOut: false,
    detail: {
      title: "DNS — WebEngine",
      description:
        "DNS is one registrar interface with vendor quirks kept in adapters. Early implementation, editorial label.",
      summary:
        "One registrar interface, with vendor quirks kept inside an adapter.",
      does:
        "DNS is a thin facade over a RegistrarProvider. The ResellerClub adapter implements search (availability) and maps vendor status strings to available, taken or unknown. Empty input returns [] without a network call. row.raw preserves the vendor string.",
      doesNot:
        "It is not a nameserver, not a DNS hosting panel, and not a multi-vendor platform. ResellerClub register, renew, transfer and restore throw 'not implemented'. No DnsHostProvider implementation is shipped, and there are no Namecheap, OpenSRS, GoDaddy or Cloudflare adapters in libraries/dns/src/providers/. WebEngine and GrapeVine do not import DNS today.",
      dependencies:
        "No dependencies.",
      maturityNote:
        "Early implementation is the editorial label. One adapter method works against a real public API; the rest is interface placeholder.",
      docs: "docs/dns/README.md",
      site: null
    }
  },
  {
    id: "stenzil",
    name: "Stenzil",
    package: "@citrusworx/stenzil",
    role: "Templates",
    maturity: "Early implementation",
    tier: "supporting",
    path: "/stenzil/",
    repo: "libraries/stenzil",
    npm: "@citrusworx/stenzil",
    external: null,
    linkedOut: false,
    detail: {
      title: "Stenzil — WebEngine",
      description:
        "Stenzil turns template source into tokens and a typed AST. Early implementation, editorial label.",
      summary:
        "A template-language front end: source to tokens, then to a typed AST.",
      does:
        "Stenzil tokenizes .stzl source and parses it into a typed TemplateAST. Curly {{ }} carries runtime expressions, if, for and comments; bracket [ ] carries compile-time extends, slots, fills, includes and components. LexerError and ParseError report line and column. Stenzil.tokenize and Stenzil.parse are available as static methods and standalone exports.",
      doesNot:
        "No codegen and no compile method. No CLI. Layout merge is parsed, not resolved. The grammar has no stability guarantee. It is not a Juice alternative, not a WordPress theme runtime, and not integrated with WebEngine.",
      dependencies:
        "No dependencies.",
      maturityNote:
        "Early implementation is the editorial label. The lexer and parser are real; everything after the AST is planned.",
      docs: "docs/stenzil/README.md",
      site: null
    }
  },
  {
    id: "kiwipress",
    name: "KiwiPress",
    package: "@citrusworx/kiwipress",
    role: "Content",
    maturity: "Active development",
    tier: "linked",
    path: null,
    repo: "packages/kiwipress",
    npm: "@citrusworx/kiwipress",
    // No resolving public site yet. The repository package path and npm are the
    // real destinations; `plannedSite` is rendered as text, never as an href.
    external: "https://github.com/citrusworx/WebEngine/tree/master/packages/kiwipress",
    linkedOut: true,
    detail: {
      summary:
        "WordPress content hidden behind domain objects and a Nectarine-shaped store.",
      docs: "docs/kiwipress/README.md",
      site: null,
      plannedSite: "kiwipress.citrusworx.com"
    }
  }
];

/** GitHub locations used by links. Verified against the repository layout. */
export const GITHUB = {
  repository: "https://github.com/citrusworx/WebEngine",
  tree: (path) => `https://github.com/citrusworx/WebEngine/tree/master/${path}`,
  file: (path) => `https://github.com/citrusworx/WebEngine/blob/master/${path}`,
  issues: "https://github.com/citrusworx/WebEngine/issues",
  npm: (name) => `https://www.npmjs.com/package/${name}`
};
