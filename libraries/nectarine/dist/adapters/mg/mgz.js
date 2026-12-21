"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Mngz = void 0;
exports.createMongoAdapter = createMongoAdapter;
exports.createMongoConnection = createMongoConnection;
exports.createMongoAdapterFromConfig = createMongoAdapterFromConfig;
exports.requireMongoCredentials = requireMongoCredentials;
exports.buildMongoUri = buildMongoUri;
const mongodb_1 = require("mongodb");
const errors_js_1 = require("../../contracts/errors.js");
const emitter_js_1 = require("../../diagnostics/emitter.js");
/**
 * MongoDB adapter for collection helpers on a connected client.
 *
 * Credentials are {@link DatabaseCredentials} from
 * {@link NectarineConfig.resolveCredentials} â€” YAML names the env keys;
 * this adapter receives the resolved values. It does not read `process.env`
 * itself.
 *
 * Connect once, run collection helpers, then disconnect. Helpers do not
 * close the client after a single operation.
 *
 * @example
 * ```ts
 * const creds = config.resolveCredentials("mongodb");
 * if (!creds) throw new Error("MongoDB env is incomplete");
 * const mg = createMongoAdapter(creds);
 * await mg.connect();
 * await mg.insertOne("users", { email: "a@example.com" });
 * await mg.disconnect();
 * ```
 */
class Mngz {
    constructor(credentials, options = {}) {
        this.client = null;
        this.connecting = null;
        this.credentials = requireMongoCredentials(credentials);
        this.uri = buildMongoUri(this.credentials);
        this.options = options;
        this.diagnostics = (0, emitter_js_1.createDiagnosticEmitter)({
            vendor: "mongodb",
            onDiagnostic: options.onDiagnostic,
            debug: options.debug,
        });
    }
    static fromCredentials(credentials, options = {}) {
        return new Mngz(credentials, options);
    }
    get connected() {
        return this.client !== null;
    }
    async connect() {
        if (this.client) {
            return this.client;
        }
        if (!this.connecting) {
            const startedAt = Date.now();
            this.connecting = this.openClient()
                .then((client) => {
                this.diagnostics.emit("info", "NECTARINE_CONNECTED", "connect", "MongoDB client ready", { durationMs: Date.now() - startedAt });
                return client;
            })
                .catch((error) => {
                this.diagnostics.emit("error", "NECTARINE_CONNECT_FAILED", "connect", "MongoDB client failed", { errorName: error instanceof Error ? error.name : typeof error });
                throw error;
            })
                .finally(() => {
                this.connecting = null;
            });
        }
        return this.connecting;
    }
    async openClient() {
        const poolOptions = this.options.pool ?? {};
        const driverOptions = {
            ...(poolOptions.max === undefined ? {} : { maxPoolSize: poolOptions.max }),
            ...(poolOptions.idleTimeoutMs === undefined ? {} : { maxIdleTimeMS: poolOptions.idleTimeoutMs }),
            ...(poolOptions.connectionTimeoutMs === undefined
                ? {}
                : { connectTimeoutMS: poolOptions.connectionTimeoutMs }),
        };
        // Keep the exact one-argument driver call when no pool sizing is asked for.
        const client = Object.keys(driverOptions).length === 0
            ? new mongodb_1.MongoClient(this.uri)
            : new mongodb_1.MongoClient(this.uri, driverOptions);
        try {
            await client.connect();
        }
        catch (error) {
            await client.close().catch(() => undefined);
            throw error;
        }
        this.client = client;
        return client;
    }
    /**
     * The connected driver's database for {@link DatabaseCredentials.database}.
     */
    db() {
        return this.requireClient().db(this.credentials.database);
    }
    /**
     * A collection on the connected database. Does not create it.
     */
    collection(name) {
        return this.db().collection(requireCollectionName(name));
    }
    async createCollection(name) {
        return this.db().createCollection(requireCollectionName(name));
    }
    async insertOne(collection, document) {
        if (document == null || typeof document !== "object" || Array.isArray(document)) {
            throw new errors_js_1.NectarineError("NECTARINE_QUERY_INVALID", "MongoDB adapter insertOne() requires a document object");
        }
        return this.collection(collection).insertOne(document);
    }
    async insertMany(collection, documents) {
        if (!Array.isArray(documents) || documents.length === 0) {
            throw new errors_js_1.NectarineError("NECTARINE_QUERY_INVALID", "MongoDB adapter insertMany() requires a non-empty documents array");
        }
        return this.collection(collection).insertMany([...documents]);
    }
    /** Driver-independent lifecycle: connect and discard the driver handle. */
    async open() {
        await this.connect();
    }
    /** Point-in-time adapter state. Issues no command of its own. */
    inspect() {
        return { vendor: "mongodb", connected: this.client !== null };
    }
    async disconnect() {
        if (this.connecting) {
            await this.connecting.catch(() => undefined);
        }
        const client = this.client;
        if (!client) {
            return;
        }
        this.client = null;
        await client.close();
        this.diagnostics.emit("info", "NECTARINE_DISCONNECTED", "connect", "MongoDB client closed", { reason: "requested" });
    }
    async end() {
        return this.disconnect();
    }
    requireClient() {
        if (!this.client) {
            throw new errors_js_1.NectarineError("NECTARINE_NOT_CONNECTED", "MongoDB adapter is not connected. Call connect() before using the client");
        }
        return this.client;
    }
}
exports.Mngz = Mngz;
function createMongoAdapter(credentials, options = {}) {
    return Mngz.fromCredentials(credentials, options);
}
/**
 * Unified connection factory for MongoDB. Lives on the adapter subpath, never
 * on the package root: the root entry must not load a driver.
 */
function createMongoConnection(options) {
    return createMongoAdapter(options.credentials, {
        onDiagnostic: options.onDiagnostic,
        debug: options.debug,
        pool: options.pool,
    });
}
/**
 * Build a MongoDB adapter from a loaded config when the active vendor is
 * mongodb and env values resolve. Returns `null` when the vendor is not
 * mongodb or credentials are incomplete (same as `resolveCredentials()`).
 */
function createMongoAdapterFromConfig(config, vendor) {
    if (config.getVendor(vendor) !== "mongodb") {
        return null;
    }
    const credentials = config.resolveCredentials("mongodb");
    if (!credentials) {
        return null;
    }
    return createMongoAdapter(credentials);
}
function requireMongoCredentials(credentials) {
    if (!credentials) {
        throw new errors_js_1.NectarineError("NECTARINE_CREDENTIALS_INCOMPLETE", "MongoDB adapter requires DatabaseCredentials");
    }
    const user = credentials.user?.trim();
    const password = credentials.password?.trim();
    const host = credentials.host?.trim();
    const database = credentials.database?.trim();
    const port = Number(credentials.port);
    if (!user || !password || !host || !database) {
        throw new errors_js_1.NectarineError("NECTARINE_CREDENTIALS_INCOMPLETE", "MongoDB adapter requires complete credentials: user, password, host, port, and database");
    }
    if (!Number.isFinite(port)) {
        throw new errors_js_1.NectarineError("NECTARINE_CONFIG_INVALID", `MongoDB adapter port must be a finite number, got ${JSON.stringify(credentials.port)}`);
    }
    return { user, password, host, port, database };
}
function buildMongoUri(credentials) {
    const complete = requireMongoCredentials(credentials);
    const user = encodeURIComponent(complete.user);
    const password = encodeURIComponent(complete.password);
    return `mongodb://${user}:${password}@${complete.host}:${complete.port}/${complete.database}?authSource=admin`;
}
function requireCollectionName(name) {
    const collection = name?.trim();
    if (!collection) {
        throw new errors_js_1.NectarineError("NECTARINE_CONFIG_INVALID", "MongoDB adapter requires a collection name");
    }
    return collection;
}
//# sourceMappingURL=mgz.js.map