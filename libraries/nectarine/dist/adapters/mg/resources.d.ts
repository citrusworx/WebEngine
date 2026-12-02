import type { Collection, Document } from "mongodb";
import { type CrudMethod } from "../../compiler/compiler.js";
import type { LoadedResource } from "../../config/types.js";
export type MongoQueryParams = Readonly<Record<string, string | number | boolean | null>>;
export declare function mongoCollectionName(resource: LoadedResource): string;
export declare function mongoIndexes(schema: LoadedResource["schema"]): {
    name: string;
    key: Map<string, 1 | -1>;
    unique: boolean;
}[];
export declare function executeMongoQuery(collection: Collection, resource: LoadedResource, method: CrudMethod | "read", name: string, params: MongoQueryParams): Promise<import("mongodb").InsertOneResult<Document> | import("mongodb").WithId<Document> | import("mongodb").WithId<Document>[] | import("mongodb").UpdateResult<Document> | import("mongodb").DeleteResult | null>;
