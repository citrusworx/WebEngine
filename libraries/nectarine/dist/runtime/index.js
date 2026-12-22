"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createNectarineRuntime = createNectarineRuntime;
const compiler_js_1 = require("../compiler/compiler.js");
const errors_js_1 = require("../compiler/errors.js");
const normalize_js_1 = require("../compiler/normalize.js");
const errors_js_2 = require("../contracts/errors.js");
function isConfig(value) {
    return typeof value.getResource === "function";
}
function resolveMethod(method) {
    const resolved = (0, normalize_js_1.resolveCrudMethod)(method);
    if (resolved === undefined) {
        throw new errors_js_2.NectarineError("NECTARINE_CONFIG_INVALID", `Unsupported resource method: ${JSON.stringify(method)}`);
    }
    return resolved;
}
/**
 * MongoDB resources declare `collection` instead of `table`. Executing them is
 * C-recovery work (A7) and is deliberately refused rather than compiled as SQL.
 */
function declaresMongoCollection(schema) {
    return Object.values(schema).some((model) => (0, errors_js_1.isRecord)(model) && typeof model.collection === "string");
}
function notImplemented(args, method) {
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
function createNectarineRuntime(options) {
    const compiler = new compiler_js_1.CCompiler();
    const unboundPolicy = options.unbound ?? "throw";
    const unboundCall = (args, method) => {
        if (unboundPolicy === "notImplemented") {
            return notImplemented(args, method);
        }
        throw new errors_js_2.NectarineError("NECTARINE_QUERY_INVALID", `No executable binding for ${args.resource}.${method}.${args.name}`);
    };
    return {
        async execute(args) {
            const method = resolveMethod(args.method);
            const key = `${args.resource}.${method}.${args.name}`;
            if (options.filter !== undefined &&
                !options.filter({ resource: args.resource, method, name: args.name })) {
                return unboundCall(args, method);
            }
            const handler = options.handlers?.[key];
            if (handler !== undefined) {
                return handler({ ...args, method });
            }
            if (options.execute !== undefined) {
                return options.execute({ ...args, method });
            }
            const resource = isConfig(options.resources)
                ? options.resources.getResource(args.resource)
                : options.resources.get(args.resource);
            if (resource === undefined) {
                throw new errors_js_2.NectarineError("NECTARINE_CONFIG_INVALID", `Unknown resource: ${args.resource}`);
            }
            if (declaresMongoCollection(resource.schema)) {
                throw new errors_js_2.NectarineError("NECTARINE_RUNTIME_UNSUPPORTED", `Resource "${args.resource}" is MongoDB-shaped; collection execution requires the recovered executor (C-recovery, A7)`);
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
                throw new errors_js_2.NectarineError("NECTARINE_CONFIG_INVALID", "Runtime inspect() requires an inspect source");
            }
            return options.inspect();
        },
    };
}
//# sourceMappingURL=index.js.map