import { MongoClient } from "mongodb";
import type {
    Collection,
    Db,
    Document,
    InsertManyResult,
    InsertOneResult,
    OptionalUnlessRequiredId,
} from "mongodb";
import type { NectarineConfig } from "../../config/NectarineConfig.js";
import type { DatabaseCredentials, DatabaseVendor } from "../../config/types.js";
import { NectarineError } from "../../contracts/errors.js";
import type { AdapterOptions, DatabaseDiagnostics, NectarineConnectionOptions } from "../../contracts/connection.js";
import { createDiagnosticEmitter } from "../../diagnostics/emitter.js";
import type { DiagnosticEmitter } from "../../diagnostics/emitter.js";

export type { DatabaseCredentials, DatabaseVendor } from "../../config/types.js";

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
export class Mngz {
    private client: MongoClient | null = null;
    private connecting: Promise<MongoClient> | null = null;
    private readonly credentials: DatabaseCredentials;
    private readonly uri: string;
    private readonly options: AdapterOptions;
    private readonly diagnostics: DiagnosticEmitter;

    constructor(credentials: DatabaseCredentials, options: AdapterOptions = {}) {
        this.credentials = requireMongoCredentials(credentials);
        this.uri = buildMongoUri(this.credentials);
        this.options = options;
        this.diagnostics = createDiagnosticEmitter({
            vendor: "mongodb",
            onDiagnostic: options.onDiagnostic,
            debug: options.debug,
        });
    }

    static fromCredentials(credentials: DatabaseCredentials, options: AdapterOptions = {}): Mngz {
        return new Mngz(credentials, options);
    }

    get connected(): boolean {
        return this.client !== null;
    }

    async connect(): Promise<MongoClient> {
        if (this.client) {
            return this.client;
        }
        if (!this.connecting) {
            const startedAt = Date.now();
            this.connecting = this.openClient()
                .then((client) => {
                    this.diagnostics.emit(
                        "info",
                        "NECTARINE_CONNECTED",
                        "connect",
                        "MongoDB client ready",
                        { durationMs: Date.now() - startedAt },
                    );
                    return client;
                })
                .catch((error: unknown) => {
                    this.diagnostics.emit(
                        "error",
                        "NECTARINE_CONNECT_FAILED",
                        "connect",
                        "MongoDB client failed",
                        { errorName: error instanceof Error ? error.name : typeof error },
                    );
                    throw error;
                })
                .finally(() => {
                    this.connecting = null;
                });
        }
        return this.connecting;
    }

    private async openClient(): Promise<MongoClient> {
        const poolOptions = this.options.pool ?? {};
        const driverOptions = {
            ...(poolOptions.max === undefined ? {} : { maxPoolSize: poolOptions.max }),
            ...(poolOptions.idleTimeoutMs === undefined ? {} : { maxIdleTimeMS: poolOptions.idleTimeoutMs }),
            ...(poolOptions.connectionTimeoutMs === undefined
                ? {}
                : { connectTimeoutMS: poolOptions.connectionTimeoutMs }),
        };
        // Keep the exact one-argument driver call when no pool sizing is asked for.
        const client =
            Object.keys(driverOptions).length === 0
                ? new MongoClient(this.uri)
                : new MongoClient(this.uri, driverOptions);

        try {
            await client.connect();
        } catch (error) {
            await client.close().catch(() => undefined);
            throw error;
        }

        this.client = client;
        return client;
    }

    /**
     * The connected driver's database for {@link DatabaseCredentials.database}.
     */
    db(): Db {
        return this.requireClient().db(this.credentials.database);
    }

    /**
     * A collection on the connected database. Does not create it.
     */
    collection<T extends Document = Document>(name: string): Collection<T> {
        return this.db().collection<T>(requireCollectionName(name));
    }

    async createCollection<T extends Document = Document>(name: string): Promise<Collection<T>> {
        return this.db().createCollection<T>(requireCollectionName(name));
    }

    async insertOne<T extends Document = Document>(
        collection: string,
        document: OptionalUnlessRequiredId<T>,
    ): Promise<InsertOneResult<T>> {
        if (document == null || typeof document !== "object" || Array.isArray(document)) {
            throw new NectarineError("NECTARINE_QUERY_INVALID", "MongoDB adapter insertOne() requires a document object");
        }

        return this.collection<T>(collection).insertOne(document);
    }

    async insertMany<T extends Document = Document>(
        collection: string,
        documents: ReadonlyArray<OptionalUnlessRequiredId<T>>,
    ): Promise<InsertManyResult<T>> {
        if (!Array.isArray(documents) || documents.length === 0) {
            throw new NectarineError("NECTARINE_QUERY_INVALID", "MongoDB adapter insertMany() requires a non-empty documents array");
        }

        return this.collection<T>(collection).insertMany([...documents]);
    }

    /** Driver-independent lifecycle: connect and discard the driver handle. */
    async open(): Promise<void> {
        await this.connect();
    }

    /** Point-in-time adapter state. Issues no command of its own. */
    inspect(): DatabaseDiagnostics {
        return { vendor: "mongodb", connected: this.client !== null };
    }

    async disconnect(): Promise<void> {
        if (this.connecting) {
            await this.connecting.catch(() => undefined);
        }

        const client = this.client;
        if (!client) {
            return;
        }
        this.client = null;
        await client.close();
        this.diagnostics.emit(
            "info",
            "NECTARINE_DISCONNECTED",
            "connect",
            "MongoDB client closed",
            { reason: "requested" },
        );
    }

    async end(): Promise<void> {
        return this.disconnect();
    }

    private requireClient(): MongoClient {
        if (!this.client) {
            throw new NectarineError(
                "NECTARINE_NOT_CONNECTED",
                "MongoDB adapter is not connected. Call connect() before using the client",
            );
        }
        return this.client;
    }
}

export function createMongoAdapter(
    credentials: DatabaseCredentials,
    options: AdapterOptions = {},
): Mngz {
    return Mngz.fromCredentials(credentials, options);
}

/**
 * Unified connection factory for MongoDB. Lives on the adapter subpath, never
 * on the package root: the root entry must not load a driver.
 */
export function createMongoConnection(options: NectarineConnectionOptions): Mngz {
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
export function createMongoAdapterFromConfig(
    config: NectarineConfig,
    vendor?: DatabaseVendor,
): Mngz | null {
    if (config.getVendor(vendor) !== "mongodb") {
        return null;
    }

    const credentials = config.resolveCredentials("mongodb");
    if (!credentials) {
        return null;
    }

    return createMongoAdapter(credentials);
}

export function requireMongoCredentials(
    credentials: Partial<DatabaseCredentials> | null | undefined,
): DatabaseCredentials {
    if (!credentials) {
        throw new NectarineError(
            "NECTARINE_CREDENTIALS_INCOMPLETE",
            "MongoDB adapter requires DatabaseCredentials",
        );
    }

    const user = credentials.user?.trim();
    const password = credentials.password?.trim();
    const host = credentials.host?.trim();
    const database = credentials.database?.trim();
    const port = Number(credentials.port);

    if (!user || !password || !host || !database) {
        throw new NectarineError(
            "NECTARINE_CREDENTIALS_INCOMPLETE",
            "MongoDB adapter requires complete credentials: user, password, host, port, and database",
        );
    }

    if (!Number.isFinite(port)) {
        throw new NectarineError(
            "NECTARINE_CONFIG_INVALID",
            `MongoDB adapter port must be a finite number, got ${JSON.stringify(credentials.port)}`,
        );
    }

    return { user, password, host, port, database };
}

export function buildMongoUri(credentials: DatabaseCredentials): string {
    const complete = requireMongoCredentials(credentials);
    const user = encodeURIComponent(complete.user);
    const password = encodeURIComponent(complete.password);
    return `mongodb://${user}:${password}@${complete.host}:${complete.port}/${complete.database}?authSource=admin`;
}

function requireCollectionName(name: string): string {
    const collection = name?.trim();
    if (!collection) {
        throw new NectarineError("NECTARINE_CONFIG_INVALID", "MongoDB adapter requires a collection name");
    }
    return collection;
}

