/*
  One route table for the site. Pages, navigation, the sitemap and the SEO
  plugin all read from here, so a new page cannot exist without a canonical
  path.

  `nav` entries appear in the primary navigation; `footer` groups appear in
  the footer. Paths are directory URLs (`/ecosystem/`) so the built output is
  static HTML, not client-routed shells.
*/

export const SITE = {
  name: "CitrusWorx",
  origin: "https://citrusworx.com",
  description:
    "CitrusWorx builds an ecosystem of software engines, developer tools and computing technologies around clarity, creativity and developer independence."
};

/*
 * `built` flips to true in Phase 5 when the page exists. Until then those
 * routes are intentionally absent from the sitemap (the nav still points at
 * them, so a Phase 3 preview has known dead links).
 */
export const PAGES = [
  { path: "/", title: "CitrusWorx — Engineering without unnecessary complexity.", built: true },
  { path: "/ecosystem/", title: "Ecosystem", built: false },
  { path: "/products/", title: "Products", built: false },
  { path: "/webengine/", title: "WebEngine", built: false },
  { path: "/research/", title: "Research", built: false },
  { path: "/journal/", title: "Engineering Journal", built: false },
  { path: "/about/", title: "About", built: false },
  { path: "/developers/", title: "Developers", built: false },
  { path: "/contact/", title: "Contact", built: false }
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
      { label: "All products", href: "/products/" }
    ]
  },
  {
    title: "Developers",
    links: [
      { label: "Getting started", href: "/developers/#start" },
      { label: "Documentation", href: "/developers/#docs" },
      { label: "Repositories", href: "/developers/#repositories" }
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
  }
];
