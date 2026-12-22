import type { QueryFn, DatabaseDiagnostics } from "./connection.js";
import type { CompileQueryOptions, CrudMethod } from "../compiler/sql.js";
import type { NectarineConfig } from "../config/NectarineConfig.js";
import type { LoadedResource } from "../config/types.js";

/** A resource call, in the shape every handler receives. */
export type ResourceExecuteArgs = {
    resource: string;
    /** `read` is accepted as an alias of `get`. */
    method: CrudMethod | "read";
    name: string;
    binds?: readonly unknown[];
    /** Compiler options, including the published `vendor` option. */
    options?: CompileQueryOptions;
};

export type ResourceHandler = (args: ResourceExecuteArgs) => Promise<unknown>;

/** Returned instead of throwing when `unbound` is `"notImplemented"`. */
export type NotImplementedResult = {
    status: "notImplemented";
    resource: string;
    method: string;
    name: string;
};

/**
 * Executes named resources without importing a driver.
 *
 * `inspect()` delegates to the source supplied at creation; a runtime with no
 * source cannot answer it and says so rather than inventing a vendor.
 */
export type NectarineRuntime = {
    execute(args: ResourceExecuteArgs): Promise<unknown>;
    inspect(): Promise<DatabaseDiagnostics>;
};

export type CreateNectarineRuntimeOptions = {
    /** A loaded config, or a map for tests and explicit wiring. */
    resources: NectarineConfig | ReadonlyMap<string, LoadedResource>;
    /** Executor for compiled SQL. Never a driver import. */
    query: QueryFn;
    /** Named slots, keyed "resource.method.Name". */
    handlers?: Readonly<Record<string, ResourceHandler>>;
    /** Catch-all after named handlers and before compilation. */
    execute?: ResourceHandler;
    /** What an unbound call does. Default "throw". */
    unbound?: "throw" | "notImplemented";
    /** Gate the runtime: a false result is an unbound call. */
    filter?: (args: Pick<ResourceExecuteArgs, "resource" | "method" | "name">) => boolean;
    /** Source for `inspect()`. */
    inspect?: () => DatabaseDiagnostics | Promise<DatabaseDiagnostics>;
};
