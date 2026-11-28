import { response, type ResponseData, type Route } from "@citrusworx/seltzer";
import { requireUser } from "../auth/current-user.js";
import { MediaInputError } from "../media/index.js";
import type { AppContext } from "../types/context.js";

/** ~6 MB decoded; the store enforces the smaller decoded cap. */
const MAX_BASE64_CHARS = 8 * 1024 * 1024;

function badRequest(message: string): ResponseData {
  return response({ status: 400, body: { error: message } });
}

/**
 * Authenticated upload. The client sends base64 JSON so Seltzer's existing body
 * parser works; there is no multipart handling in the stack.
 */
async function upload(ctx: AppContext): Promise<ResponseData> {
  const auth = await requireUser(ctx.locals.store, ctx);
  if (auth.response) {
    return auth.response;
  }

  const body =
    ctx.body && typeof ctx.body === "object" && !Array.isArray(ctx.body)
      ? (ctx.body as Record<string, unknown>)
      : null;
  const data = body?.data;

  if (typeof data !== "string" || !data) {
    return badRequest("data is required");
  }
  if (data.length > MAX_BASE64_CHARS) {
    return response({ status: 413, body: { error: "Image is too large" } });
  }
  if (data.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) {
    return badRequest("data must be base64");
  }

  try {
    const stored = await ctx.locals.media.save(Buffer.from(data, "base64"));
    return response({ status: 201, body: stored });
  } catch (error) {
    if (error instanceof MediaInputError) {
      return badRequest(error.message);
    }
    throw error;
  }
}

/**
 * Public capability URL. File names are random UUIDs, so a private recipe's
 * photo is not enumerable, but anyone holding the URL can read it.
 */
async function serve(ctx: AppContext): Promise<ResponseData> {
  const found = await ctx.locals.media.read(ctx.params.name ?? "");
  if (!found) {
    return response({ status: 404, body: { error: "Image not found" } });
  }

  return {
    headers: {
      "Content-Type": found.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
    body: found.data,
  };
}

export const mediaRoutes: Route<AppContext>[] = [
  { method: "POST", path: "/api/media", handler: upload },
  { method: "GET", path: "/media/:name", handler: serve },
];
