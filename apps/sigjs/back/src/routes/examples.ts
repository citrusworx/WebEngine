import { listApiOperations } from "@citrusworx/nectarine/api";
import type { NectarineConfig } from "@citrusworx/nectarine/config";
import type { ResponseData, Route } from "@citrusworx/seltzer";
import type { AppContext } from "../types/context.js";

type ExampleHandler = (ctx: AppContext) => ResponseData | Promise<ResponseData>;

const handlers: Record<string, ExampleHandler> = {
  listExamples: async ({ locals }) => ({
    body: await locals.store.examples.list()
  }),

  bySlug: async ({ locals, params }) => {
    const slug = params.slug?.trim();
    if (!slug) {
      return { status: 400, body: { error: "Missing example slug" } };
    }

    const example = await locals.store.examples.bySlug(slug);
    if (!example) {
      return { status: 404, body: { error: "Example not found" } };
    }

    return { body: example };
  }
};

/**
 * Seltzer routes derived from exampleAPI.yml. The YAML owns method, endpoint,
 * and query name; this host owns the handler for each query name.
 */
export function createExampleRoutes(nectarine: NectarineConfig): Route<AppContext>[] {
  const operations = listApiOperations("example", nectarine.getResource("example").api);

  return operations.map((operation) => {
    const name = operation.query ?? operation.name;
    const handler = handlers[name];
    if (!handler) {
      throw new Error(
        `exampleAPI.yml names "${name}" but the Sig.js site host has no handler for it.`
      );
    }

    return {
      method: operation.method,
      path: operation.path,
      handler
    };
  });
}
