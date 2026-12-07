/// <reference path="./virtual.d.ts" />
import { catalog as rawCatalog } from "virtual:docs";
import type { DocsCatalog } from "./types";
import "./docs.css";

const catalog = rawCatalog as DocsCatalog;

const GITHUB_BLOB = "https://github.com/citrusworx/WebEngine/blob/master";

function pageIdFromPath(path: string): string {
  const raw = path.replace(/^\/docs\/?/, "").replace(/\/+$/, "");
  if (!raw || raw === "index" || raw === "index.html") {
    return catalog.defaultPageId;
  }
  return raw;
}

type Attrs = Record<string, string | undefined>;

function tag(tagName: string, attrs: Attrs = {}, children: (Node | string)[] = []): HTMLElement {
  const el = document.createElement(tagName);
  for (const [key, value] of Object.entries(attrs)) {
    if (value !== undefined) {
      el.setAttribute(key, value);
    }
  }
  for (const child of children) {
    el.append(child);
  }
  return el;
}

function fallbackHref(): string {
  const page = catalog.pages[catalog.defaultPageId];
  return page ? page.href : "/docs";
}

export function DocsReader(props: { path: string }): HTMLElement {
  const page = catalog.pages[pageIdFromPath(props.path)];

  if (!page) {
    return tag("div", { container: "", narrow: "", stack: "", paddingY: "3rem" }, [
      tag("p", { eyebrow: "" }, ["Docs"]),
      tag("h1", {}, ["Page not found"]),
      tag("p", {}, [`Nothing in this library's docs matches ${props.path}.`]),
      tag("a", { href: fallbackHref() }, ["Back to the docs index"])
    ]);
  }

  const groupLabel =
    catalog.nav.find((group) => group.id === page.group)?.label ?? "Docs";

  const nav = tag("nav", { "docs-nav": "", "aria-label": "Docs" });
  for (const group of catalog.nav) {
    const items = tag("ul", { "docs-nav-list": "" });
    for (const item of group.items) {
      const current = item.id === page.id;
      items.append(
        tag("li", {}, [
          tag(
            "a",
            {
              href: item.href,
              "aria-current": current ? "page" : undefined,
              fontWeight: current ? "700" : "500"
            },
            [item.title]
          )
        ])
      );
    }
    nav.append(
      tag("div", { "docs-nav-group": "", stack: "" }, [
        tag("p", { "docs-nav-label": "" }, [group.label]),
        items
      ])
    );
  }

  const body = tag("div", { "docs-body": "" });
  body.innerHTML = page.html;

  const article = tag("article", { "docs-article": "" }, [
    tag("p", { "docs-crumb": "" }, [
      `${groupLabel} · `,
      tag("a", { href: `${GITHUB_BLOB}/${page.source}` }, ["edit this page"])
    ]),
    body
  ]);

  return tag("div", { "docs-layout": "", container: "" }, [nav, article]);
}
