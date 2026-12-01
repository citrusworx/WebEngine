import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { Environment } from "@citrusworx/types";
import type { Blueprint, DeploymentManifest } from "@citrusworx/types";
import {
    createBuiltinRegistry,
    NECTARINE_MODULE_ID,
    WebEngine,
    type NectarineModuleHandle
} from "./index.js";

const blueprintsRoot = path.resolve(import.meta.dirname, "../blueprints");
const blueprintNames = ["webstore", "blog", "social-network"] as const;
const tempDirs: string[] = [];

const savedEnv = { ...process.env };

beforeAll(() => {
    for (const key of [
        "PG_USER",
        "PG_PASS",
        "PG_HOST",
        "PG_PORT",
        "PG_DB",
        "NECTARINE_CONFIG",
        "REQUIRE_DATABASE"
    ]) {
        delete process.env[key];
    }
    process.env.NODE_ENV = "test";
    process.env.ALLOW_SEED_FALLBACK = "1";
});

afterAll(() => {
    for (const key of Object.keys(process.env)) {
        if (!(key in savedEnv)) {
            delete process.env[key];
        }
    }
    for (const [key, value] of Object.entries(savedEnv)) {
        process.env[key] = value;
    }
});

afterEach(() => {
    for (const dir of tempDirs.splice(0)) {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});

function copyBlueprint(name: string): string {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), `webengine-blueprint-${name}-`));
    tempDirs.push(dir);
    fs.cpSync(path.join(blueprintsRoot, name), dir, { recursive: true });
    return dir;
}

function readBlueprint(name: string): Blueprint {
    return JSON.parse(
        fs.readFileSync(path.join(blueprintsRoot, name, "blueprint.json"), "utf8")
    ) as Blueprint;
}

function manifestFor(blueprint: Blueprint): DeploymentManifest {
    return {
        id: `${blueprint.name}-dev`,
        createdAt: new Date(0),
        projectId: blueprint.name,
        blueprint,
        environment: Environment.DEVELOPMENT,
        modules: [...blueprint.modules],
        services: [...blueprint.services],
        adapters: { ...blueprint.adapters },
        infrastructure: { server: true, database: true }
    };
}

describe("WebEngine runnable blueprints", () => {
    for (const name of blueprintNames) {
        it(`${name} has honest metadata and boots the kernel`, async () => {
            const blueprint = readBlueprint(name);
            expect(blueprint.name).toBe(name);
            expect(blueprint.version).toBe("0.1.0");
            expect(blueprint.modules).toEqual(["core", "web", "nectarine"]);
            expect(blueprint.services).toContain("web");
            expect(blueprint.services).toContain("api");

            const registry = createBuiltinRegistry();
            for (const moduleId of blueprint.modules) {
                expect(registry.has(moduleId)).toBe(true);
            }

            const dir = copyBlueprint(name);
            const engine = new WebEngine({
                blueprint,
                environment: Environment.DEVELOPMENT,
                deploymentManifest: manifestFor(blueprint),
                cwd: dir
            });

            await engine.init();
            expect(engine.initialized).toBe(true);
            expect(engine.getHealthSummary()?.allOk).toBe(true);
            expect(engine.getKiwiConfig()?.webengine.app_name).toBe(`${name}-blueprint`);

            const handle = engine
                .getKernelContext()
                ?.getModuleHandle<NectarineModuleHandle>(NECTARINE_MODULE_ID);
            expect(handle?.seedFallback).toBe(true);
            expect(handle?.vendor).toBe("postgres");

            const operations = handle?.listApiOperations() ?? [];
            expect(operations.length).toBeGreaterThanOrEqual(4);
            expect(operations.every((operation) => operation.path.startsWith("/api/"))).toBe(true);

            await engine.teardown();
            expect(engine.initialized).toBe(false);
        });
    }
});
