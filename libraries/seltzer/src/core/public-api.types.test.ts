import { describe, expect, expectTypeOf, it } from "vitest";
import {
    AbortError,
    HttpError,
    MemoryIdempotencyStore,
    NetworkError,
    Seltzer,
    TimeoutError,
    UnboundOperationsError,
    UrlError,
    client,
    createClient,
    generateRoutes,
    response,
    validationError,
    type ApiOperation,
    type ClientCallOptions,
    type ClientConfig,
    type ClientResponseDecoder,
    type ClientResponseMeta,
    type CorsOptions,
    type Endpoint,
    type EndpointWithDecoder,
    type ExecuteArgs,
    type GenerateRoutesOptions,
    type HostOptions,
    type HttpMethod,
    type IdempotencyBeginResult,
    type IdempotencyOptions,
    type IdempotencyResponse,
    type IdempotencyScope,
    type IdempotencyScopeResolver,
    type IdempotencyStore,
    type InitOptions,
    type ListenOptions,
    type MemoryIdempotencyStoreOptions,
    type OperationHandler,
    type PipelineContext,
    type QueryInput,
    type QueryPrimitive,
    type QueryValue,
    type RequestContext,
    type ResponseData,
    type Route,
    type RouteContract,
    type SendOptions,
    type SeltzerClient,
    type SeltzerLogger,
    type Stage,
    type StageName,
    type UnboundOperationPolicy,
    type ValidatedInput,
    type ValidationIssue,
} from "../index.js";

/**
 * `tsc -p tsconfig.types.json` checks these annotations.
 * The public type surface and error classes are frozen compatibility contracts.
 */
describe("public API types", () => {
    it("keeps request, route, option, and response types importable from the package root", () => {
        const scope: IdempotencyScope = { principalId: "user-1", tenantId: "tenant-1" };
        const resolver: IdempotencyScopeResolver = () => scope;
        const options: InitOptions<{ requestId: string }> = {
            locals: { requestId: "r1" },
            bodyLimit: 1024,
            cors: {
                origin: "https://app.example",
                methods: ["GET", "POST"],
                headers: ["Content-Type"],
                credentials: true,
                maxAge: 60,
            } satisfies CorsOptions,
            logger: (message: string) => void message,
            debug: false,
            idempotency: { scope: resolver, ttlMs: 1000, store: new MemoryIdempotencyStore() },
        } satisfies InitOptions<{ requestId: string }>;
        const listen: ListenOptions<{ requestId: string }> = {
            host: "127.0.0.1",
            locals: { requestId: "r2" },
            headersTimeout: 20_000,
            requestTimeout: 30_000,
            keepAliveTimeout: 5_000,
            bodyLimit: 0,
            onListening: (port) => void port,
            logger: (message: string) => void message,
            debug: true,
            idempotency: false,
        };
        const contract: RouteContract = { resource: "items", name: "create", body: { name: "string.required" } };
        const route: Route = {
            method: "POST",
            path: "/items",
            contract,
            handler: (ctx): ResponseData => ({ status: 201, body: { id: ctx.params.id, body: ctx.body } }),
        };
        const sendOptions: SendOptions = { head: true };
        const responseData: ResponseData = { status: 200, headers: { "X-Test": "1" }, body: { ok: true } };
        const stage: Stage = () => {
            const validated: ValidatedInput<{ name: string }> = { body: { name: "x" } };
            return validated.body ? response({ body: validated.body }) : undefined;
        };
        const logger: SeltzerLogger = (message: string) => void message;
        const queryPrimitive: QueryPrimitive = null;
        const queryValue: QueryValue = [1, "two", false];
        const query: QueryInput = { limit: queryValue, cursor: queryPrimitive };
        const issue: ValidationIssue = { path: ["items", 0, "name"], message: "Required" };

        const hostOptions: HostOptions = { baseUrl: "https://api.example", headers: { "X-Test": "1" } };
        const meta: ClientResponseMeta = { status: 200, statusText: "OK", headers: { "content-type": "application/json" } };
        const decode: ClientResponseDecoder<{ id: string }> = (body, responseMeta) => {
            void responseMeta;
            return body as { id: string };
        };
        const callOptions: ClientCallOptions = {
            ...hostOptions,
            timeout: 1000,
            query,
            decode,
            allowAbsoluteUrl: true,
        };
        const endpoint: Endpoint = { path: "/items", endpoint: "items.list", options: callOptions };
        const operation: ApiOperation = {
            resource: "items",
            crud: "list",
            name: "listItems",
            method: "GET" satisfies HttpMethod,
            path: "/items",
            query: "limit",
            body: { name: "string.required" },
        };
        const executable: ExecuteArgs = {
            resource: "items",
            query: "limit",
            params: { id: "1" },
            body: undefined,
            ctx: {} as RequestContext,
            operation,
        };
        const operationHandler: OperationHandler = (args) => response({ body: args.params });
        const generateOptions: GenerateRoutesOptions = {
            handlers: { listItems: operationHandler },
            execute: operationHandler,
            unbound: "notImplemented" satisfies UnboundOperationPolicy,
            notFound: () => validationError([issue]),
            filter: (entry) => entry.method !== "DELETE",
        };
        const generated: Route[] = generateRoutes([operation], generateOptions);
        const app: Seltzer = Seltzer.init(options).route(route).before("validate", stage).replace("validate", stage);

        expect(app).toBeInstanceOf(Seltzer);
        expect(listen.host).toBe("127.0.0.1");
        expect(generated).toHaveLength(1);
        expect(responseData).toBeDefined();
        expect(sendOptions.head).toBe(true);
        expect(logger).toBeTypeOf("function");
        expect(endpoint.endpoint).toBe("items.list");
        expect(executable.params.id).toBe("1");
    });

    it("keeps client, idempotency, pipeline, validation, generate, and error-class types public", async () => {
        const config: ClientConfig<{ id: string }> = {
            baseUrl: "https://api.example",
            timeout: 1000,
            headers: { "X-Test": "1" },
            decode: (body): { id: string } => body as { id: string },
        };
        const inferred = createClient(config);
        const unknownClient: SeltzerClient = client;
        const decodedEndpoint: EndpointWithDecoder<{ id: string }> = {
            path: "/items",
            endpoint: "items",
            options: { decode: (body): { id: string } => body as { id: string } },
        };
        // Type-only checks: the helper is never called, so no request is sent.
        const assertClientCallTypes = () => {
            expectTypeOf(inferred.get({ path: "/items", endpoint: "items" })).toEqualTypeOf<
                Promise<{ id: string }>
            >();
            expectTypeOf(unknownClient.get({ path: "/items", endpoint: "items" })).toEqualTypeOf<
                Promise<unknown>
            >();
            expectTypeOf(unknownClient.get(decodedEndpoint)).toEqualTypeOf<
                Promise<{ id: string }>
            >();
        };
        void assertClientCallTypes;

        const idempotencyOptions: IdempotencyOptions = { scope: () => ({ principalId: "p" }), ttlMs: 1000 };
        const memoryOptions: MemoryIdempotencyStoreOptions = {
            now: () => 0,
            cleanupThreshold: 32,
            maxRecords: 10,
            maxPendingRecords: 5,
            maxCachedResponseBytes: 1024,
        };
        const store: IdempotencyStore = new MemoryIdempotencyStore(memoryOptions);
        const begin: IdempotencyBeginResult = await store.begin("key", "fp", 1000);
        const stored: IdempotencyResponse = { status: 200, headers: { "X-Test": "1" }, body: "ok" };
        if (begin.outcome === "started") {
            await store.complete("key", "fp", begin.leaseToken, stored);
            await store.release("key", "fp", begin.leaseToken);
        }
        expect(["started", "pending", "mismatch", "capacity", "replay"]).toContain(begin.outcome);
        expect(idempotencyOptions.ttlMs).toBe(1000);

        const pipelineContext: PipelineContext = {
            req: {} as RequestContext["req"],
            res: {} as RequestContext["res"],
            method: "POST",
            path: "/items",
            query: {},
            params: {},
            body: undefined,
            headers: {},
            locals: {},
            route: { method: "POST", path: "/items", handler: () => ({}) },
            response: { status: 200 },
            bodyLimit: 1024,
            rawBody: Buffer.from(""),
            idempotencyClaim: { key: "k", fingerprint: "f", leaseToken: "l" },
        };
        const stageName: StageName = "parse";
        expect(pipelineContext.bodyLimit).toBe(1024);
        expect(stageName).toBe("parse");

        const httpError = new HttpError(404, "Not Found", { "content-type": "application/json" }, { error: "x" }, "{}");
        expectTypeOf(httpError.code).toEqualTypeOf<"HTTP_ERROR">();
        expectTypeOf(httpError.status).toEqualTypeOf<number>();
        expectTypeOf(httpError.statusText).toEqualTypeOf<string>();
        expectTypeOf(httpError.headers).toEqualTypeOf<Readonly<Record<string, string>>>();
        expectTypeOf(httpError.body).toEqualTypeOf<unknown>();
        const timeoutError = new TimeoutError(1000);
        expectTypeOf(timeoutError.code).toEqualTypeOf<"TIMEOUT">();
        expectTypeOf(timeoutError.timeoutMs).toEqualTypeOf<number>();
        const abortError = new AbortError(new Error("stop"));
        expectTypeOf(abortError.code).toEqualTypeOf<"ABORTED">();
        expectTypeOf(abortError.reason).toEqualTypeOf<unknown>();
        const networkError = new NetworkError("failed", { cause: new Error("root") });
        expectTypeOf(networkError.code).toEqualTypeOf<"NETWORK">();
        expectTypeOf(networkError.cause).toEqualTypeOf<unknown>();
        const urlError = new UrlError("bad url");
        expectTypeOf(urlError.code).toEqualTypeOf<"INVALID_URL">();
        const unboundError = new UnboundOperationsError([]);
        expectTypeOf(unboundError.operations).toEqualTypeOf<readonly ApiOperation[]>();

        expect(httpError).toBeInstanceOf(Error);
        expect(timeoutError).toBeInstanceOf(Error);
        expect(abortError).toBeInstanceOf(Error);
        expect(networkError).toBeInstanceOf(Error);
        expect(urlError).toBeInstanceOf(Error);
        expect(unboundError).toBeInstanceOf(Error);
    });
});
