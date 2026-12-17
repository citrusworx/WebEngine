/*
  Read-only projection of the site's canonical product register.

  The register lives in `front/src/content/products.mjs` and is the single source
  of the claims the site may make: `front/scripts/check-content.mjs` verifies the
  published pages against it. This module reads it at runtime rather than copying
  it, so the API and the pages cannot drift, and a move or a shape change fails
  loudly at startup instead of serving stale data.

  Only public, already-published fields are exposed. Repository-relative paths
  become GitHub URLs: the paths are an implementation detail of the site, not of
  the API. `JOURNAL.requiredFields` is a check contract, so it is not exposed.
*/

import { readFileSync } from "node:fs";

type Unknown = Record<string, unknown>;

type RegisterLinks = {
    tree: (path: string) => string;
    npm: (name: string) => string;
};

export type ProductLinks = {
    site: string;
    docs: string | null;
    repo: string | null;
    npm: string | null;
};

export type ProductSummary = {
    id: string;
    name: string;
    version: string;
    npmVersion: string | null;
    classification: string;
    category: string | null;
    status: string;
    statusDetail: string | null;
    summary: string;
    notThis: string | null;
    href: string;
    links: ProductLinks;
};

export type ProductsPayload = {
    source: string;
    count: number;
    catalog: string[];
    products: ProductSummary[];
    supporting: ProductSummary[];
};

export type JournalPayload = {
    published: unknown[];
    plannedCategories: string[];
    collections: string[];
};

const REGISTER = new URL("../../front/src/content/products.mjs", import.meta.url);

function fail(message: string): never {
    throw new Error(`Content register (${REGISTER.pathname}): ${message}`);
}

function asRecord(value: unknown, where: string): Unknown {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        fail(`${where} must be an object`);
    }
    return value as Unknown;
}

function asArray(value: unknown, where: string): unknown[] {
    if (!Array.isArray(value)) {
        fail(`${where} must be an array`);
    }
    return value;
}

function requiredString(record: Unknown, key: string, where: string): string {
    const value = record[key];
    if (typeof value !== "string" || value.length === 0) {
        fail(`${where}.${key} must be a non-empty string`);
    }
    return value;
}

function optionalString(record: Unknown, key: string): string | null {
    const value = record[key];
    return typeof value === "string" && value.length > 0 ? value : null;
}

function stringList(value: unknown, where: string): string[] {
    return asArray(value, where).map((entry, index) => {
        if (typeof entry !== "string" || entry.length === 0) {
            fail(`${where}[${index}] must be a non-empty string`);
        }
        return entry;
    });
}

const register = (await import(REGISTER.href)) as Unknown;
const github = asRecord(register.GITHUB, "GITHUB") as unknown as RegisterLinks;

if (typeof github.tree !== "function" || typeof github.npm !== "function") {
    fail("GITHUB.tree and GITHUB.npm must be functions");
}

function projectEntry(raw: unknown, where: string): ProductSummary {
    const entry = asRecord(raw, where);
    const href = requiredString(entry, "href", where);
    const docs = optionalString(entry, "docs");
    const repo = optionalString(entry, "repo");
    const npm = optionalString(entry, "npm");

    return {
        id: requiredString(entry, "id", where),
        name: requiredString(entry, "name", where),
        version: requiredString(entry, "version", where),
        npmVersion: optionalString(entry, "npmVersion"),
        classification: requiredString(entry, "classification", where),
        category: optionalString(entry, "category"),
        status: requiredString(entry, "status", where),
        statusDetail: optionalString(entry, "statusDetail"),
        summary: requiredString(entry, "summary", where),
        notThis: optionalString(entry, "notThis"),
        href,
        links: {
            site: href,
            docs: docs ? github.tree(docs) : null,
            repo: repo ? github.tree(repo) : null,
            npm: npm ? github.npm(npm) : null
        }
    };
}

function projectList(value: unknown, where: string): ProductSummary[] {
    return asArray(value, where).map((entry, index) => projectEntry(entry, `${where}[${index}]`));
}

const products = projectList(register.PRODUCTS, "PRODUCTS");
const supporting = projectList(register.SUPPORTING, "SUPPORTING");

const catalog = asArray(register.CATALOG, "CATALOG").map((entry, index) => {
    return requiredString(asRecord(entry, `CATALOG[${index}]`), "id", `CATALOG[${index}]`);
});

const journal = asRecord(register.JOURNAL, "JOURNAL");
/*
  Journal entries are authored as markdown under content/journal and rendered at
  build time. The build writes a manifest into dist; the API serves that, so the
  pages and the API cannot disagree. A tree without a build falls back to the
  register's (empty) list; a malformed manifest fails loudly rather than serving
  an empty journal.
*/
const JOURNAL_MANIFEST = new URL("../../front/dist/journal.json", import.meta.url);

function loadPublished(): unknown[] {
    let raw: string;
    try {
        raw = readFileSync(JOURNAL_MANIFEST, "utf8");
    } catch {
        return asArray(journal.published, "JOURNAL.published");
    }

    const parsed = JSON.parse(raw) as Unknown;
    const entries = asArray(asRecord(parsed, "journal.json").entries, "journal.json.entries");
    for (const [index, entry] of entries.entries()) {
        const where = `journal.json.entries[${index}]`;
        const record = asRecord(entry, where);
        for (const key of ["slug", "title", "publishedAt", "category", "summary", "url"]) {
            requiredString(record, key, where);
        }
    }
    return entries;
}

const published = loadPublished();

export function getProducts(): ProductsPayload {
    return {
        source: "product register",
        count: products.length + supporting.length,
        catalog,
        products,
        supporting
    };
}

export function getJournal(): JournalPayload {
    return {
        published,
        plannedCategories: stringList(journal.plannedCategories, "JOURNAL.plannedCategories"),
        collections: stringList(journal.collections, "JOURNAL.collections")
    };
}