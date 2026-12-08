import { JUICE_FONT_CATALOG, TYPEKIT_URL } from "./catalog.js";

/**
 * Loads the Google or Typekit stylesheet for every `[font="…"]` value in the
 * document, so authors get the selected face without adding a `<link>`.
 *
 * Auto-started by importing `@citrusworx/juiceui`. Dedupe is by family: an
 * existing `<link>` for the same family (even with different weights) wins.
 */
const loadedFamilies = new Set<string>();
let kitLoaded = false;
let preconnected = false;
let observer: MutationObserver | null = null;
let started = false;

function familiesFromHref(href: string | null): string[] {
    if (!href) {
        return [];
    }
    return [...href.matchAll(/[?&]family=([^&:]+)/g)].map((match) =>
        decodeURIComponent(match[1].replace(/\+/g, " ")).toLowerCase()
    );
}

function rememberExistingLinks(): void {
    for (const link of document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')) {
        const href = link.getAttribute("href");
        for (const family of familiesFromHref(href)) {
            loadedFamilies.add(family);
        }
        if (href?.startsWith("https://use.typekit.net/")) {
            kitLoaded = true;
        }
    }
}

function preconnect(): void {
    if (preconnected) {
        return;
    }
    preconnected = true;
    const origins: readonly [string, boolean][] = [
        ["https://fonts.googleapis.com", false],
        ["https://fonts.gstatic.com", true]
    ];
    for (const [origin, crossorigin] of origins) {
        const link = document.createElement("link");
        link.rel = "preconnect";
        link.href = origin;
        if (crossorigin) {
            link.crossOrigin = "";
        }
        document.head.append(link);
    }
}

function injectStylesheet(href: string): void {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    document.head.append(link);
}

function apply(element: Element): void {
    const raw = element.getAttribute("font");
    if (!raw) {
        return;
    }
    const entry = JUICE_FONT_CATALOG[raw.trim().toLowerCase()];
    if (!entry) {
        return;
    }

    if (entry.source === "adobe") {
        if (!kitLoaded) {
            kitLoaded = true;
            injectStylesheet(TYPEKIT_URL);
        }
        return;
    }

    const family = entry.family.toLowerCase();
    if (loadedFamilies.has(family)) {
        return;
    }
    loadedFamilies.add(family);
    preconnect();
    injectStylesheet(entry.url);
}

function scan(root: ParentNode): void {
    if (root instanceof Element && root.hasAttribute("font")) {
        apply(root);
    }
    for (const element of root.querySelectorAll("[font]")) {
        apply(element);
    }
}

export function startFontAutolink(): void {
    if (started || typeof document === "undefined") {
        return;
    }
    started = true;
    rememberExistingLinks();
    scan(document);

    observer = new MutationObserver((records) => {
        for (const record of records) {
            if (record.type === "attributes") {
                if (record.target instanceof Element) {
                    apply(record.target);
                }
                continue;
            }
            for (const node of record.addedNodes) {
                if (node instanceof Element) {
                    scan(node);
                }
            }
        }
    });
    observer.observe(document.documentElement, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ["font"]
    });
}

export function stopFontAutolink(): void {
    observer?.disconnect();
    observer = null;
    started = false;
}
