/*
  Three host-scoped document roots for one KiwiEngine build.

  A root is a directory that owns a complete static site: its own `index.html`,
  its own canonical origin, its own routes, and its own `sitemap.xml` and
  `robots.txt`. Routes are relative to the root that owns them, so `/` exists
  once per root and is not a collision.

    umbrella  dist/umbrella/  kiwiengine.org, www.kiwiengine.org
    web       dist/web/       web.kiwiengine.org
    docs      dist/docs/      docs.kiwiengine.org

  Anything else is not this site. `server/src/hosts.ts` maps the hosts onto these
  roots and `server/test/hosts.test.mjs` asserts that the map still matches this
  table, so a host cannot be added in one place only.

  The eight library routes on the web root are derived from the stack register's
  `detail` blocks, so a page cannot exist without a package entry and the
  register cannot gain a route without page copy. Their title and description
  live in `src/content/stack.mjs`, not here.

  `/404.html` is built explicitly per root and is never listed in a sitemap. It
  is a route-table entry so a reader can see that it exists and why it is absent
  from indexing.

  `front/specimen.html` is the preserved Phase 1 specification. It is not a
  build input and is not served from any root.
*/

import { STACK } from "./content/stack.mjs";

const LIBRARY_PAGES = STACK.filter((entry) => entry.path && entry.detail).map(
  (entry) => ({
    path: entry.path,
    title: entry.detail.title,
    description: entry.detail.description,
    built: true
  })
);

/**
 * The error document is built per root, so its brand follows the root: the
 * umbrella and docs roots answer as KiwiEngine, the web root answers as
 * WebEngine. `dist/<root>/404.html` is the same route on each host.
 */
const errorDocument = (brand) => ({
  path: "/404.html",
  title: `Page not found — ${brand}`,
  description: `The requested ${brand} page does not exist.`,
  // Built as the error document, deliberately absent from every sitemap.
  built: false
});

/**
 * The repository is the canonical home of every document; `docs.` is an index
 * over it, never a copy. These are the only outbound hosts the site needs.
 */
const REPOSITORY = "https://github.com/citrusworx/WebEngine";

export const SITES = {
  umbrella: {
    id: "umbrella",
    name: "KiwiEngine",
    origin: "https://kiwiengine.org",
    hosts: ["kiwiengine.org", "www.kiwiengine.org"],
    /** Source directory relative to `front/`. */
    source: "umbrella",
    outDir: "dist/umbrella",
    description:
      "The umbrella over a set of software engines and libraries. The web family is live; native is proposed and sys is future.",
    pages: [
      {
        path: "/",
        title: "KiwiEngine — software engines and libraries.",
        description:
          "KiwiEngine is the umbrella over a set of software engines and libraries. The web family is live at web.kiwiengine.org; native is proposed and sys is future.",
        built: true
      },
      errorDocument("KiwiEngine")
    ],
    nav: [
      { label: "Families", href: "/#families" },
      { label: "What is real", href: "/#reality" },
      { label: "WebEngine site", href: "https://web.kiwiengine.org/" },
      { label: "Documentation", href: "https://docs.kiwiengine.org/" }
    ],
    footer: [
      {
        title: "Families",
        links: [
          { label: "Web (live)", href: "https://web.kiwiengine.org/" },
          { label: "Native (proposed)", href: "/#families" },
          { label: "Sys (future)", href: "/#families" }
        ]
      },
      {
        title: "Elsewhere",
        links: [
          { label: "Documentation", href: "https://docs.kiwiengine.org/" },
          { label: "Repository", href: REPOSITORY },
          { label: "npm", href: "https://www.npmjs.com/org/citrusworx" },
          { label: "CitrusWorx", href: "https://citrusworx.com" }
        ]
      }
    ],
    sections: {}
  },

  web: {
    id: "web",
    name: "WebEngine",
    origin: "https://web.kiwiengine.org",
    hosts: ["web.kiwiengine.org"],
    source: ".",
    outDir: "dist/web",
    description:
      "WebEngine is the web family of KiwiEngine. Five libraries ship today; the engine is an early scaffold. See what works, what the engine owns, and where to start.",
    pages: [
      {
        path: "/",
        title: "WebEngine — five libraries, one engine.",
        description:
          "WebEngine is the web family of KiwiEngine. Five libraries ship today; the engine is an early scaffold. See what works, what the engine owns, and where to start.",
        built: true
      },
      errorDocument("WebEngine"),
      {
        path: "/stack/",
        title: "Stack — WebEngine",
        description:
          "Every WebEngine package with its role, version, maturity, repository path, documentation and canonical site.",
        built: true
      },
      {
        path: "/architecture/",
        title: "Architecture — WebEngine",
        description:
          "How WebEngine splits sequence from capability, which way dependencies point, and the four lifecycle stages the engine is meant to own.",
        built: true
      },
      {
        path: "/status/",
        title: "Status — WebEngine",
        description:
          "What ships today, what is a scaffold, what is proposed and what is future, with the version drift note.",
        built: true
      },
      {
        path: "/getting-started/",
        title: "Getting started — WebEngine",
        description:
          "The install path that works today, starting with Juice and a shipped theme.",
        built: true
      },
      ...LIBRARY_PAGES
    ],
    nav: [
      { label: "Stack", href: "/stack/" },
      { label: "Architecture", href: "/architecture/" },
      { label: "Status", href: "/status/" },
      { label: "Get started", href: "/getting-started/" }
    ],
    footer: [
      {
        title: "Libraries",
        links: [
          { label: "Juice", href: "/juice/" },
          { label: "Sig.js", href: "/sigjs/" },
          { label: "Seltzer", href: "/seltzer/" },
          { label: "Nectarine", href: "/nectarine/" },
          { label: "GrapeVine", href: "/grapevine/" },
          { label: "Types", href: "/types/" },
          { label: "DNS", href: "/dns/" },
          { label: "Stenzil", href: "/stenzil/" }
        ]
      },
      {
        title: "Engine",
        links: [
          { label: "What it owns", href: "/architecture/#boundary" },
          { label: "Lifecycle", href: "/architecture/#stages" },
          { label: "Status", href: "/status/" },
          { label: "Get started", href: "/getting-started/" },
          { label: "Repository", href: REPOSITORY }
        ]
      },
      {
        title: "Elsewhere",
        links: [
          { label: "Documentation", href: "https://docs.kiwiengine.org/" },
          // The one link up to the umbrella from this root.
          { label: "KiwiEngine", href: "https://kiwiengine.org/" },
          { label: "npm", href: "https://www.npmjs.com/org/citrusworx" },
          { label: "CitrusWorx", href: "https://citrusworx.com" }
        ]
      }
    ],
    /** Library routes are part of the Stack section, not primary-nav items. */
    sections: Object.fromEntries(
      STACK.filter((entry) => entry.path).map((entry) => [entry.path, "/stack/"])
    )
  },

  docs: {
    id: "docs",
    name: "KiwiEngine Docs",
    origin: "https://docs.kiwiengine.org",
    hosts: ["docs.kiwiengine.org"],
    source: "docs",
    outDir: "dist/docs",
    description:
      "The public documentation site for KiwiEngine. Every entry links to the document at its canonical repository location.",
    pages: [
      {
        path: "/",
        title: "Documentation — KiwiEngine",
        description:
          "The public documentation site for KiwiEngine: libraries, the engine, and guides. Every entry links to the document in the repository.",
        built: true
      },
      errorDocument("KiwiEngine")
    ],
    nav: [
      { label: "Libraries", href: "/#libraries" },
      { label: "Engine", href: "/#engine" },
      { label: "Guides", href: "/#guides" },
      { label: "WebEngine site", href: "https://web.kiwiengine.org/" }
    ],
    footer: [
      {
        title: "On this page",
        links: [
          { label: "Libraries", href: "/#libraries" },
          { label: "Engine", href: "/#engine" },
          { label: "Guides", href: "/#guides" }
        ]
      },
      {
        title: "Elsewhere",
        links: [
          { label: "WebEngine site", href: "https://web.kiwiengine.org/" },
          { label: "KiwiEngine", href: "https://kiwiengine.org/" },
          { label: "Repository", href: REPOSITORY },
          { label: "All repository docs", href: `${REPOSITORY}/tree/master/docs` }
        ]
      }
    ],
    sections: {}
  }
};

/** The roots in build order. `web` last keeps the generated library pages last. */
export const ROOTS = ["umbrella", "docs", "web"];

/** Web-root pages that are actually built. Retained for the phase harnesses. */
export const BUILT_PAGES = SITES.web.pages.filter((page) => page.built);

/** Back-compat aliases for the web root. */
export const SITE = {
  name: SITES.web.name,
  origin: SITES.web.origin,
  description: SITES.web.description
};
export const PAGES = SITES.web.pages;
export const NAV = SITES.web.nav;
export const FOOTER_GROUPS = SITES.web.footer;

/** Host -> root. Kept beside the origins so a route and its host cannot drift. */
export const HOST_TO_ROOT = Object.fromEntries(
  ROOTS.flatMap((id) => SITES[id].hosts.map((host) => [host, id]))
);
