/*
  One route table for the site. Pages, navigation and the SEO plugin all read
  from here, so a new page cannot exist without a canonical path and a
  description.

  Directory URLs (`/ecosystem/`) so the built output is static HTML, not a
  client-routed shell. `built` gates the sitemap; every route below is built in
  Phase 5, so a stale `false` is a bug caught by check-content.
*/

export const SITE = {
  name: "CitrusWorx",
  origin: "https://citrusworx.com",
  description:
    "CitrusWorx builds an ecosystem of software engines, developer tools and computing technologies around clarity, creativity and developer independence."
};

export const PAGES = [
  {
    path: "/",
    title: "CitrusWorx — Engineering without unnecessary complexity.",
    description:
      "CitrusWorx builds software engines, developer tools and computing technologies designed around clarity, creativity and independence.",
    built: true
  },
  {
    path: "/ecosystem/",
    title: "Ecosystem — CitrusWorx",
    description:
      "One engine and six libraries, layered from interface to infrastructure. How the CitrusWorx technologies relate and what each one does.",
    built: true
  },
  {
    path: "/products/",
    title: "Technology index — CitrusWorx",
    description:
      "Every CitrusWorx package with its category, version and development status, from stable libraries to early tooling.",
    built: true
  },
  {
    path: "/webengine/",
    title: "WebEngine — CitrusWorx",
    description:
      "WebEngine owns the sequence around an application: describe it, compose it, deploy it, operate it. Scaffold at 0.3.0.",
    built: true
  },
  {
    path: "/research/",
    title: "Research — CitrusWorx",
    description:
      "Investigations and proposed directions behind the CitrusWorx ecosystem, classified honestly and separated from available technology.",
    built: true
  },
  {
    path: "/journal/",
    title: "Engineering Journal — CitrusWorx",
    description:
      "Architecture decisions, release notes and investigations from CitrusWorx, published as the work produces them.",
    built: true
  },
  {
    path: "/about/",
    title: "About — CitrusWorx",
    description:
      "An independent engineering and creative technology company building software engines, developer tools and computing technologies.",
    built: true
  },
  {
    path: "/developers/",
    title: "Developers — CitrusWorx",
    description:
      "Install a CitrusWorx library, read the documentation, browse the repository and follow releases.",
    built: true
  },
  {
    path: "/contact/",
    title: "Contact — CitrusWorx",
    description:
      "How to reach CitrusWorx today for questions, collaboration and security reports.",
    built: true
  },
  {
    path: "/design/",
    title: "Design system — CitrusWorx",
    description:
      "The CitrusWorx design system: palette with measured contrast, typography, spacing, components and both theme modes.",
    built: true
  }
];

/** Only pages that are actually built belong in the sitemap. */
export const BUILT_PAGES = PAGES.filter((page) => page.built);

export const NAV = [
  { label: "Ecosystem", href: "/ecosystem/" },
  { label: "WebEngine", href: "/webengine/" },
  { label: "Research", href: "/research/" },
  { label: "Journal", href: "/journal/" },
  { label: "About", href: "/about/" },
  { label: "Developers", href: "/developers/" }
];

export const FOOTER_GROUPS = [
  {
    title: "Technologies",
    links: [
      { label: "WebEngine", href: "/webengine/" },
      { label: "Juice", href: "/products/#juice" },
      { label: "Sig.js", href: "/products/#sigjs" },
      { label: "All technologies", href: "/products/" }
    ]
  },
  {
    title: "Developers",
    links: [
      { label: "Getting started", href: "/developers/#start" },
      { label: "Documentation", href: "/developers/#docs" },
      { label: "Repositories", href: "/developers/#repositories" },
      { label: "Releases", href: "/developers/#releases" }
    ]
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about/" },
      { label: "Research", href: "/research/" },
      { label: "Journal", href: "/journal/" },
      { label: "Contact", href: "/contact/" }
    ]
  },
  {
    title: "Ecosystem",
    links: [
      { label: "Overview", href: "/ecosystem/" },
      { label: "Technology index", href: "/products/" },
      { label: "Research directions", href: "/research/#directions" },
      { label: "Design system", href: "/design/" }
    ]
  }
];
