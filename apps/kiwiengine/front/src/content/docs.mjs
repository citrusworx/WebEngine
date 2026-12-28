/*
  The documentation register behind `https://docs.kiwiengine.org/`.

  This is the only thing a new document has to touch: adding an entry adds a row
  to the built index, and the page prose does not change. The index is rendered
  at build time by `front/scripts/docs-index.mjs`, so the page cannot list a
  document that the register does not carry, and the register cannot gain a
  document without it appearing.

  Every entry links to the canonical repository location, never to a copy. The
  repository is the source of truth; this site is a doorway that grows.

  `kind` selects the GitHub URL shape:
    tree  a documentation directory
    file  a single document
*/

export const DOC_SECTIONS = [
  {
    id: "libraries",
    title: "Libraries",
    blurb:
      "Each library is useful on its own. The directory holds its reference, its getting-started path and the maintenance notes.",
    entries: [
      {
        name: "Juice",
        path: "docs/juice",
        kind: "tree",
        covers:
          "Attribute-first styling, layout primitives, component runtimes and theme generation."
      },
      {
        name: "Sig.js",
        path: "docs/sigjs",
        kind: "tree",
        covers: "Signals, the JSX-to-DOM runtime and the client router."
      },
      {
        name: "Seltzer",
        path: "docs/seltzer",
        kind: "tree",
        covers: "Object routes, the ResponseData handlers and the request pipeline."
      },
      {
        name: "Nectarine",
        path: "docs/nectarine",
        kind: "tree",
        covers: "YAML models, named queries, schema compilation and the database adapters."
      },
      {
        name: "GrapeVine",
        path: "docs/grapevine",
        kind: "tree",
        covers: "DigitalOcean resources, the CLI, the apply order and the live-status notes."
      },
      {
        name: "Types",
        path: "docs/types",
        kind: "tree",
        covers: "The shared TypeScript contracts and their subpath exports."
      },
      {
        name: "DNS",
        path: "docs/dns",
        kind: "tree",
        covers: "The registrar interface, the adapter quirks and the availability examples."
      },
      {
        name: "Stenzil",
        path: "docs/stenzil",
        kind: "tree",
        covers: "The template tokenizer and parser, and the current AST limits."
      },
      {
        name: "KiwiPress",
        path: "docs/kiwipress",
        kind: "tree",
        covers: "WordPress content behind domain objects and a Nectarine-shaped store."
      }
    ]
  },
  {
    id: "engine",
    title: "Engine",
    blurb:
      "What WebEngine owns, what it does not, and the contracts the kernel runs against.",
    entries: [
      {
        name: "WebEngine",
        path: "docs/webengine/README.md",
        kind: "file",
        covers:
          "The kernel, the config loader, the module registry and the engine boundary."
      },
      {
        name: "Getting started with the engine",
        path: "docs/webengine/webengine-getting-started.md",
        kind: "file",
        covers: "The supported local path: install, config, init and teardown."
      },
      {
        name: "Nectarine kernel contract",
        path: "docs/webengine/nectarine-kernel-contract.md",
        kind: "file",
        covers: "How Nectarine operations map onto Seltzer routes inside the kernel."
      },
      {
        name: "Release gates",
        path: "docs/webengine/library-release-gates.md",
        kind: "file",
        covers: "The checks a library has to pass before it is treated as released."
      },
      {
        name: "Current state",
        path: "docs/engineering/CURRENT-STATE.md",
        kind: "file",
        covers: "The repository-wide statement of what is shipped, scaffolded and planned."
      },
      {
        name: "Known issues",
        path: "docs/engineering/KNOWN-ISSUES.md",
        kind: "file",
        covers: "Open defects and the limits that are understood but not fixed."
      }
    ]
  },
  {
    id: "guides",
    title: "Guides and courses",
    blurb:
      "Longer paths: a full application build, the tutorial course, and the design and workflow notes.",
    entries: [
      {
        name: "Make a web app",
        path: "docs/webengine/make-a-web-app.md",
        kind: "file",
        covers: "The end-to-end route from an empty directory to a served application."
      },
      {
        name: "Build an app — the course",
        path: "docs/webengine/todo-course",
        kind: "tree",
        covers: "Twelve lessons from setup to a deployed capstone, with answers and a glossary."
      },
      {
        name: "Juice page tutorial",
        path: "docs/juice/juice-page-tutorial.md",
        kind: "file",
        covers: "One page built with Juice attributes, from structure to shipped theme."
      },
      {
        name: "Juice navigation lesson",
        path: "docs/juice/juice-navigation-lesson.md",
        kind: "file",
        covers: "The navigation runtimes and the markup they require."
      },
      {
        name: "GrapeVine tutorial",
        path: "docs/grapevine/grapevine-tutorial.md",
        kind: "file",
        covers: "A first provisioning run, in dependency order, against DigitalOcean."
      },
      {
        name: "Engineering decisions",
        path: "docs/engineering/decisions",
        kind: "tree",
        covers: "The recorded decisions behind the shared libraries and their boundaries."
      }
    ]
  }
];
