import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { dump } from "js-yaml";
import { createMongoAdapterFromConfig } from "@citrusworx/nectarine/adapters/mg";
import { createMysqlAdapterFromConfig } from "@citrusworx/nectarine/adapters/ms";
import { CCompiler } from "@citrusworx/nectarine/compiler";
import { loadNectarineConfig } from "@citrusworx/nectarine/config";
import { applyMigrations, ledgerInsertSql } from "@citrusworx/nectarine/migrate";
import { runKernelLifecycle, shutdownKernel, startSeltzerFromKernel } from "../../../engines/webengine/dist/index.js";

const databaseName = process.env.NECTARINE_SMOKE_DATABASE;
assert.ok(databaseName, "Set NECTARINE_SMOKE_DATABASE to a disposable test database");
const suffix = randomUUID().replace(/-/g, "");
const items = `nectarine_items_${suffix}`;
const envKeys = {
    user: "NECTARINE_SMOKE_USER",
    password: "NECTARINE_SMOKE_PASSWORD",
    host: "NECTARINE_SMOKE_HOST",
    port: "NECTARINE_SMOKE_PORT",
    database: "NECTARINE_SMOKE_DATABASE",
};

async function withConfig(
    vendor: "mysql" | "mongodb",
    schema: object,
    queries: object,
    run: (config: ReturnType<typeof loadNectarineConfig>) => Promise<void>,
) {
    const folder = await mkdtemp(join(tmpdir(), "nectarine-database-smoke-"));
    const configPath = join(folder, "nectarine.config.yaml");
    try {
        await Promise.all([
            writeFile(configPath, dump({
                version: "1",
                database: { default: vendor, [vendor]: { env: envKeys } },
                resources: [{ name: "item", schema: "itemSchema.yml", queries: "itemQueries.yml", api: "itemAPI.yml" }],
            })),
            writeFile(join(folder, "itemSchema.yml"), dump(schema)),
            writeFile(join(folder, "itemQueries.yml"), dump({ item: queries })),
            writeFile(join(folder, "kiwi.config.toml"), [
                'version = "1.0.0"', '[kernel]', 'modules = ["nectarine"]',
                '[webengine]', 'app_name = "nectarine-smoke"', 'host = "127.0.0.1"', 'port = 9091',
            ].join("\n")),
            writeFile(join(folder, "itemAPI.yml"), dump({ item: {
                create: { add: { method: "POST", path: "/items", query: vendor === "mysql" ? "upsert" : "add",
                    body: { id: "string.required", displayName: "string.required", ...(vendor === "mysql" ? { payload: "object.required" } : {}) } } },
                read: { getItem: { method: "GET", path: vendor === "mysql" ? "/items/tag/:tag" : "/items/:id", query: vendor === "mysql" ? "byTag" : "byId" } },
                update: { rename: { method: "PATCH", path: "/items/:id", query: "rename", body: { displayName: "string.required" } } },
                delete: { remove: { method: "DELETE", path: "/items/:id", query: "byId" } },
            } })),
        ]);
        const port = vendor === "mysql" ? process.env.NECTARINE_SMOKE_MYSQL_PORT ?? "3306" :
            process.env.NECTARINE_SMOKE_MONGO_PORT ?? "27017";
        await run(loadNectarineConfig(configPath, {
            env: { ...process.env, NECTARINE_SMOKE_PORT: port },
        }));
        const previousPort = process.env.NECTARINE_SMOKE_PORT;
        const previousConfig = process.env.NECTARINE_CONFIG;
        process.env.NECTARINE_SMOKE_PORT = port;
        process.env.NECTARINE_CONFIG = configPath;
        try {
            await verifyHost(folder, vendor);
        } finally {
            if (previousPort === undefined) delete process.env.NECTARINE_SMOKE_PORT;
            else process.env.NECTARINE_SMOKE_PORT = previousPort;
            if (previousConfig === undefined) delete process.env.NECTARINE_CONFIG;
            else process.env.NECTARINE_CONFIG = previousConfig;
        }
    } finally {
        await rm(folder, { recursive: true, force: true });
    }
}

async function verifyHost(folder: string, vendor: "mysql" | "mongodb") {
    const host = await runKernelLifecycle(folder);
    try {
        assert.ok(host.healthSummary.allOk);
        const http = await startSeltzerFromKernel(host, { port: 0, onListening: () => undefined });
        try {
            const base = `http://127.0.0.1:${http.port}`;
            const readPath = vendor === "mysql" ? "/items/tag/live" : "/items/web";
            const post = { id: "web", displayName: "Original", ...(vendor === "mysql" ? { payload: { tag: "live" } } : {}) };
            async function request(path: string, method = "GET", body?: object) {
                const response = await fetch(`${base}${path}`, {
                    method,
                    ...(body ? { headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : {}),
                    signal: AbortSignal.timeout(5000),
                });
                const result: unknown = await response.json();
                assert.equal(response.status, 200, `${vendor} ${method} ${path}: ${JSON.stringify(result)}`);
                return result;
            }
            assert.deepEqual(await request("/items", "POST", post), { ok: true, rowCount: 1 });
            assert.deepEqual(await request("/items/web", "PATCH", { displayName: "Renamed" }), { ok: true, rowCount: 1 });
            const read = await request(readPath);
            const row = Array.isArray(read) ? read[0] : read;
            assert.ok(row && typeof row === "object" && "displayName" in row);
            assert.equal(row.displayName, "Renamed");
            assert.deepEqual(await request("/items/web", "DELETE"), { ok: true, rowCount: 1 });
        } finally {
            await http.close();
        }
    } finally {
        await shutdownKernel(host.modulesInOrder, host.context);
    }
}

async function mysqlSmoke() {
    const idFilter = { column: "id", operator: "eq", value: "$1" };
    await withConfig("mysql", {
        Item: {
            table: items,
            fields: { id: "string PRIMARY KEY", displayName: "string NOT NULL", payload: "json" },
            indexes: { display_name_idx: { columns: ["displayName"] } },
        },
    }, {
        create: { upsert: {
            insert: { into: items, columns: ["id", "displayName", "payload"], values: ["$1", "$2", "$3::json"] },
            onDuplicateKeyUpdate: ["displayName", "payload"],
        } },
        get: { byTag: {
            select: ["displayName"], from: items,
            where: { column: "payload", path: "tag", operator: "eq", value: "$1" },
        } },
        update: { rename: { table: items, set: ["displayName"], values: ["$1"], where: { ...idFilter, value: "$2" } } },
        delete: { byId: { from: items, where: idFilter } },
    }, async (config) => {
        const adapter = createMysqlAdapterFromConfig(config);
        assert.ok(adapter);
        await adapter.connect();
        try {
            const resource = config.getResource("item");
            const execute = { query: adapter.query.bind(adapter) };
            await applyMigrations({ execute, vendor: "mysql", tableSchema: databaseName, schemas: [{
                Item: { table: items, fields: { id: "string PRIMARY KEY", oldName: "string NOT NULL", payload: "json" } },
            }] });
            const version = `001_rename_${suffix}`;
            const options = {
                vendor: "mysql", execute, tableSchema: databaseName, schemas: [resource.schema],
                migrations: [{ version, operations: [{ renameColumn: { table: items, from: "oldName", to: "displayName" } }] }],
            };
            await assert.rejects(applyMigrations({ ...options, execute: {
                async query(sql, params) {
                    if (sql === ledgerInsertSql) throw new Error("Simulated failure before migration ledger insert");
                    return execute.query(sql, params);
                },
            } }), /Simulated failure/);
            assert.deepEqual((await applyMigrations(options)).applied, [version]);
            assert.deepEqual((await applyMigrations(options)).skipped, [version]);

            const compiler = new CCompiler();
            const query = (method: string, name: string, params: readonly unknown[]) => adapter.query(
                compiler.buildQuery(compiler.clean_parse(resource.queries, resource.name, method), name, undefined, { vendor: "mysql" }),
                params,
            );
            await query("create", "upsert", ["one", "Original", { tag: "old" }]);
            await query("create", "upsert", ["one", "Updated", { tag: "new" }]);
            assert.deepEqual((await query("get", "byTag", ["old"])).rows, []);
            assert.equal((await query("get", "byTag", ["new"])).rows[0]?.displayName, "Updated");
            await query("update", "rename", ["Renamed", "one"]);
            assert.equal((await query("get", "byTag", ["new"])).rows[0]?.displayName, "Renamed");
            await query("delete", "byId", ["one"]);
            assert.deepEqual((await query("get", "byTag", ["new"])).rows, []);
        } finally {
            await adapter.disconnect();
        }
    });
}

async function mongoSmoke() {
    const idFilter = { id: { $param: "id" } };
    const displayName = { $param: "displayName" };
    await withConfig("mongodb", {
        collection: items,
        indexes: { item_id: { keys: { id: 1 }, unique: true } },
    }, {
        create: { add: { document: { ...idFilter, displayName } } },
        get: { byId: { filter: idFilter, one: true } },
        update: { rename: { filter: idFilter, set: { displayName } } },
        delete: { byId: { filter: idFilter } },
    }, async (config) => {
        const adapter = createMongoAdapterFromConfig(config);
        assert.ok(adapter);
        await adapter.connect();
        try {
            const resource = config.getResource("item");
            await adapter.ensureResource(resource);
            await adapter.ensureResource(resource);
            await adapter.runNamedQuery(resource, "create", "add", { id: "one", displayName: "Original" });
            await assert.rejects(adapter.runNamedQuery(resource, "create", "add", { id: "one", displayName: "Duplicate" }),
                { code: 11000 });
            await adapter.runNamedQuery(resource, "update", "rename", { id: "one", displayName: "Renamed" });
            const document = await adapter.runNamedQuery(resource, "read", "byId", { id: "one" });
            assert.ok(document && "displayName" in document);
            assert.equal(document.displayName, "Renamed");
            await adapter.runNamedQuery(resource, "delete", "byId", { id: "one" });
            assert.equal(await adapter.runNamedQuery(resource, "get", "byId", { id: "one" }), null);
        } finally {
            await adapter.disconnect();
        }
    });
}

async function main() {
    await mysqlSmoke();
    console.log("MySQL migrations and named CRUD passed");
    await mongoSmoke();
    console.log("MongoDB collection, indexes, and named CRUD passed");
}

void main().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
});
