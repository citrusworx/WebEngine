import type { Collection, Document } from "mongodb";
import { CCompiler, type CrudMethod } from "../../compiler/compiler.js";
import { isRecord } from "../../compiler/errors.js";
import type { LoadedResource } from "../../config/types.js";

const compiler = new CCompiler();

// Runtime values occupy scalar positions. Objects with MongoDB operators belong in YAML.
export type MongoQueryParams = Readonly<Record<string, string | number | boolean | null>>;

export function mongoCollectionName(resource: LoadedResource): string {
    const name = resource.schema.collection;
    if (typeof name !== "string" || !name.trim()) {
        throw new Error(`MongoDB resource ${resource.name} requires schema.collection`);
    }
    return name;
}

export function mongoIndexes(schema: LoadedResource["schema"]) {
    const indexes = schema.indexes ?? {};
    if (!isRecord(indexes)) {
        throw new Error("MongoDB schema.indexes must be a map of index names");
    }
    return Object.entries(indexes).map(([name, spec]) => {
        if (!isRecord(spec) || !isRecord(spec.keys) || !Object.keys(spec.keys).length ||
            (spec.unique !== undefined && typeof spec.unique !== "boolean")) {
            throw new Error(`Invalid MongoDB index: ${name}`);
        }
        const key = new Map<string, 1 | -1>();
        for (const [field, direction] of Object.entries(spec.keys)) {
            if (direction !== 1 && direction !== -1) {
                throw new Error(`MongoDB index ${name}: ${field} must use 1 or -1`);
            }
            key.set(field, direction);
        }
        return { name, key, unique: spec.unique === true };
    });
}

function bind(value: unknown, params: MongoQueryParams): unknown {
    if (Array.isArray(value)) {
        return value.map((entry) => bind(entry, params));
    }
    if (!isRecord(value) || value instanceof Date) {
        return value;
    }
    if (Object.hasOwnProperty.call(value, "$param")) {
        const name = value.$param;
        if (Object.keys(value).length !== 1 || typeof name !== "string" ||
            !Object.hasOwnProperty.call(params, name)) {
            throw new Error(`Invalid or missing MongoDB query parameter: ${String(name)}`);
        }
        const parameter = params[name];
        if (parameter !== null && typeof parameter !== "string" && typeof parameter !== "boolean" &&
            !(typeof parameter === "number" && Number.isFinite(parameter))) {
            throw new Error(`MongoDB query parameter ${name} must be a scalar`);
        }
        return parameter;
    }
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, bind(entry, params)]));
}

function document(value: unknown, field: string, params: MongoQueryParams): Document {
    if (!isRecord(value) || Object.hasOwnProperty.call(value, "$param")) {
        throw new Error(`MongoDB query requires a ${field} object`);
    }
    return bind(value, params) as Document;
}

export async function executeMongoQuery(
    collection: Collection,
    resource: LoadedResource,
    method: CrudMethod | "read",
    name: string,
    params: MongoQueryParams,
) {
    const { queries, method: operation } = compiler.clean_parse(resource.queries, resource.name, method);
    const query = Object.hasOwnProperty.call(queries, name) ? queries[name] : undefined;
    if (!isRecord(query)) {
        throw new Error(`MongoDB query not found: ${resource.name}.${method}.${name}`);
    }

    if (operation === "create") {
        return collection.insertOne(document(query.document, "document", params));
    }
    const filter = document(query.filter, "filter", params);
    if (operation === "get") {
        return query.one === true ? collection.findOne(filter) : collection.find(filter).toArray();
    }
    if (Object.keys(filter).length === 0) {
        throw new Error(`MongoDB ${operation} requires a nonempty filter`);
    }
    if (operation === "update") {
        return collection.updateOne(filter, { $set: document(query.set, "set", params) });
    }
    return collection.deleteOne(filter);
}
