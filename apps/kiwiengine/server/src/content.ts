/*
  Read-only projection of the site's verified stack register.

  The register lives in `front/src/content/stack.mjs`; `front/scripts/check-content.mjs`
  verifies the built page against it. This module reads it at runtime rather than
  copying it, so the API and the page cannot drift.

  Phase 1 exposes only what the register already carries. A move or a shape
  change fails loudly at startup instead of serving stale data.
*/

type Unknown = Record<string, unknown>;

export type StackEntry = {
    id: string;
    name: string;
    package: string;
    version: string;
    role: string;
    path: string | null;
    repo: string | null;
    npm: string | null;
    external: string | null;
    linkedOut: boolean;
};

export type StackPayload = {
    source: string;
    count: number;
    entries: StackEntry[];
};

const REGISTER = new URL("../../front/src/content/stack.mjs", import.meta.url);
const VERSIONS_MODULE = new URL("../../front/scripts/versions.mjs", import.meta.url);

function fail(message: string): never {
    throw new Error(`Stack register (${REGISTER.pathname}): ${message}`);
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

function projectEntry(raw: unknown, where: string, versions: Unknown): StackEntry {
    const entry = asRecord(raw, where);
    const id = requiredString(entry, "id", where);
    const linkedOut = entry.linkedOut;
    if (typeof linkedOut !== "boolean") {
        fail(`${where}.linkedOut must be a boolean`);
    }

    const resolved = versions[id];
    if (typeof resolved !== "string" || resolved.length === 0) {
        fail(`${where} has no resolved manifest version for "${id}"`);
    }

    return {
        id,
        name: requiredString(entry, "name", where),
        package: requiredString(entry, "package", where),
        version: resolved,
        role: requiredString(entry, "role", where),
        path: optionalString(entry, "path"),
        repo: optionalString(entry, "repo"),
        npm: optionalString(entry, "npm"),
        external: optionalString(entry, "external"),
        linkedOut
    };
}

const register = (await import(REGISTER.href)) as Unknown;
const versionModule = (await import(VERSIONS_MODULE.href)) as { VERSIONS?: Unknown };
const versions = asRecord(versionModule.VERSIONS, "VERSIONS");
const entries = asArray(register.STACK, "STACK").map((entry, index) =>
    projectEntry(entry, `STACK[${index}]`, versions)
);

for (const entry of entries) {
    if (entry.linkedOut && entry.external === null) {
        fail(`${entry.id} is linked out without an external location`);
    }
    if (!entry.linkedOut && entry.path === null) {
        fail(`${entry.id} is not linked out and has no site path`);
    }
}

export function getStack(): StackPayload {
    return {
        source: "stack register",
        count: entries.length,
        entries
    };
}
