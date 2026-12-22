import { CCompiler } from "../compiler/compiler.js";
import { isRecord } from "../compiler/errors.js";
import { resolveCrudMethod } from "../compiler/normalize.js";
import type { CrudMethod } from "../compiler/sql.js";
import type { NectarineConfig } from "../config/NectarineConfig.js";
import type { LoadedResource } from "../config/types.js";
import { NectarineError } from "../contracts/errors.js";
import type {
    CreateNectarineRuntimeOptions,
    NectarineRuntime,
    NotImplementedResult,
    ResourceExecuteArgs,
} from "../contracts/runtime.js";

function isConfig(value: CreateNectarineRuntimeOptions["resources"]): value is NectarineConfig {
    return typeof (value as { getResource?: unknown }).getResource === "function";
}

function resolveMethod(method: ResourceExecuteArgs["method"]): CrudMethod {
    const resolved = resolveCrudMethod(method);
    if (resolved === undefined) {
        throw new NectarineError(
            "NECTARINE_CONFIG_INVALID",
            `Unsupported resource method: ${JSON.stringify(method)}`,
        );
    }
    return resolved;
}

/**
 * MongoDB resources declare `collection` instead of `table`. Executing them is
 * C-recovery work (A7) and is deliberately refused rather than compiled as SQL.
 */
function declaresMongoCollection(schema: Record<string, unknown>): boolean {
    return Object.values(schema).some(
        (model) => isRecord(model) && typeof model.collection === "string",
    );
}

function notImplemented(args: ResourceExecuteArgs, method: string): NotImplementedResult {
    return {
        status: "notImplemented",
        resource: args.resource,
        method,
        name: args.name,
    };
}

/**
 * Build a driver-free runtime over loaded resources.
 *
 * Precedence: filter → named handler → catch-all handler → compiled SQL.
 * An unbound call throws by default; `unbound: "notImplemented"` returns a
 * typed sentinel instead, so a host can degrade deliberately.
 */
export function createNectarineRuntime(options: CreateNectarineRuntimeOptions): NectarineRuntime {
    const compiler = new CCompiler();
    const unboundPolicy = options.unbound ?? "throw";

    const unboundCall = (
        args: ResourceExecuteArgs,
        method: string,
    ): NotImplementedResult => {
        if (unboundPolicy === "notImplemented") {
            return notImplemented(args, method);
        }
        throw new NectarineError(
            "NECTARINE_QUERY_INVALID",
            `No executable binding for ${args.resource}.${method}.${args.name}`,
        );
    };

    return {
        async execute(args) {
            const method = resolveMethod(args.method);
            const key = `${args.resource}.${method}.${args.name}`;

            if (
                options.filter !== undefined &&
                !options.filter({ resource: args.resource, method, name: args.name })
            ) {
                return unboundCall(args, method);
            }

            const handler = options.handlers?.[key];
            if (handler !== undefined) {
                return handler({ ...args, method });
            }
            if (options.execute !== undefined) {
                return options.execute({ ...args, method });
            }

            const resource: LoadedResource | undefined = isConfig(options.resources)
                ? options.resources.getResource(args.resource)
                : options.resources.get(args.resource);
            if (resource === undefined) {
                throw new NectarineError(
                    "NECTARINE_CONFIG_INVALID",
                    `Unknown resource: ${args.resource}`,
                );
            }
            if (declaresMongoCollection(resource.schema)) {
                throw new NectarineError(
                    "NECTARINE_RUNTIME_UNSUPPORTED",
                    `Resource "${args.resource}" is MongoDB-shaped; collection execution requires the recovered executor (C-recovery, A7)`,
                );
            }

            const cleaned = compiler.clean_parse(resource.queries, args.resource, method);
            if (!Object.prototype.hasOwnProperty.call(cleaned.queries, args.name)) {
                return unboundCall(args, method);
            }

            const sql = compiler.buildQuery(cleaned, args.name, method, args.options);
            return options.query(sql, args.binds ?? []);
        },

        async inspect() {
            if (options.inspect === undefined) {
                throw new NectarineError(
                    "NECTARINE_CONFIG_INVALID",
                    "Runtime inspect() requires an inspect source",
                );
            }
            return options.inspect();
        },
    };
}
