import { timingSafeEqual } from "node:crypto";
import type { NectarineConfig } from "@citrusworx/nectarine/config";
import {
  validationError,
  type RequestContext,
  type ResponseData,
  type Route
} from "@citrusworx/seltzer";
import { compilePlaytestQueries } from "./db/named-queries.js";
import { normalizeEmail } from "./email.js";

export type WaitlistExecutor = {
  query(
    sql: string,
    params?: readonly unknown[]
  ): Promise<{ rowCount?: number | null; rows?: unknown[] }>;
};

export type PlaytestRouteOptions = {
  adminToken?: string;
  /**
   * Local browser convenience. Do not enable this in production.
   * Allows GET /playtest-signups?token=... in addition to the Bearer header.
   */
  allowQueryToken?: boolean;
  /**
   * Development convenience. Loopback requests may read the waitlist without
   * presenting the token. The server still requires PLAYTEST_ADMIN_TOKEN to
   * be configured. Disabled in production.
   */
  allowLocalReads?: boolean;
};

const SUCCESS_MESSAGE = "You're on the list. We'll email you when the Alpha opens.";
const FAILURE_MESSAGE = "Could not submit your application. Please try again.";
const READ_FAILURE_MESSAGE = "Could not load the waitlist. Please try again.";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function postgresErrorCode(error: unknown): string {
  if (isRecord(error) && typeof error.code === "string") {
    return error.code;
  }
  return "unknown";
}

function bearerToken(headers: Record<string, string>): string | undefined {
  const match = /^Bearer\s+(.+)$/i.exec(headers.authorization?.trim() ?? "");
  return match?.[1]?.trim() || undefined;
}

/**
 * Browser-native login prompt support. The browser sends:
 *   Authorization: Basic base64("<username>:<password>")
 * Use username "admin" and the playtest admin token as the password.
 */
function basicToken(headers: Record<string, string>): string | undefined {
  const match = /^Basic\s+(.+)$/i.exec(headers.authorization?.trim() ?? "");
  if (!match?.[1]) {
    return undefined;
  }

  try {
    const decoded = Buffer.from(match[1], "base64").toString("utf8");
    const separator = decoded.indexOf(":");
    if (separator < 0) {
      return undefined;
    }
    return decoded.slice(separator + 1) || undefined;
  } catch {
    return undefined;
  }
}

function requestToken(
  ctx: RequestContext,
  allowQueryToken: boolean
): string | undefined {
  const headerToken = bearerToken(ctx.headers) ?? basicToken(ctx.headers);
  if (headerToken) {
    return headerToken;
  }

  if (!allowQueryToken) {
    return undefined;
  }

  return ctx.query.token?.trim() || undefined;
}

function isLoopback(ctx: RequestContext): boolean {
  const address = ctx.req.socket.remoteAddress;
  return (
    address === "127.0.0.1" ||
    address === "::1" ||
    address === "::ffff:127.0.0.1"
  );
}

function tokenMatches(provided: string | undefined, expected: string): boolean {
  if (!provided) {
    return false;
  }

  const providedBytes = Buffer.from(provided, "utf8");
  const expectedBytes = Buffer.from(expected, "utf8");

  return (
    providedBytes.length === expectedBytes.length &&
    timingSafeEqual(providedBytes, expectedBytes)
  );
}

function unauthorized(): ResponseData {
  return {
    status: 401,
    headers: {
      // Triggers the browser's native login prompt. Use username "admin"
      // and PLAYTEST_ADMIN_TOKEN as the password.
      "WWW-Authenticate": 'Basic realm="Playtest Admin", charset="UTF-8"'
    },
    body: { error: "Unauthorized" }
  };
}

function signupFromRow(row: unknown): Record<string, unknown> | null {
  if (!isRecord(row)) {
    return null;
  }

  return {
    id: row.id,
    email: row.email,
    created_at: row.created_at instanceof Date
      ? row.created_at.toISOString()
      : row.created_at
  };
}

export function createPlaytestRoutes(
  nectarine: NectarineConfig,
  executor: WaitlistExecutor,
  options: PlaytestRouteOptions = {}
): Route[] {
  const queries = compilePlaytestQueries(nectarine);
  const adminToken = options.adminToken?.trim() || undefined;
  const allowQueryToken = options.allowQueryToken === true;
  const allowLocalReads = options.allowLocalReads === true;

  const readWaitlist = async (ctx: RequestContext): Promise<ResponseData> => {
    if (!adminToken) {
      return {
        status: 503,
        body: { error: "Admin access is not configured." }
      };
    }

    const localRead = allowLocalReads && isLoopback(ctx);

    if (!localRead && !tokenMatches(requestToken(ctx, allowQueryToken), adminToken)) {
      return unauthorized();
    }

    try {
      const result = await executor.query(queries.listWaitlist);
      const signups = (result.rows ?? [])
        .map(signupFromRow)
        .filter((row): row is Record<string, unknown> => row !== null);

      return {
        status: 200,
        body: { ok: true, count: signups.length, signups }
      };
    } catch (error) {
      // Never log waitlist contents or database detail values.
      console.error("Playtest waitlist read failed", { code: postgresErrorCode(error) });
      return {
        status: 500,
        body: { ok: false, error: READ_FAILURE_MESSAGE }
      };
    }
  };

  return [
    {
      method: "GET",
      path: "/api/health",
      handler: (): ResponseData => ({
        body: { ok: true, service: "trivia-royale-back" }
      })
    },
    {
      method: "GET",
      path: "/playtest-signups",
      handler: readWaitlist
    },
    {
      method: "GET",
      path: "/api/playtest-signups",
      handler: readWaitlist
    },
    {
      method: "POST",
      path: "/api/playtest-signups",
      contract: {
        resource: "playtestSignup",
        name: "JoinWaitlist",
        body: { email: "string.required" }
      },
      handler: async (ctx): Promise<ResponseData> => {
        const email = normalizeEmail(isRecord(ctx.body) ? ctx.body.email : undefined);

        if (!email) {
          return validationError([
            { path: ["email"], message: "Enter a valid email address." }
          ]);
        }

        try {
          // The database enforces UNIQUE (email); ON CONFLICT DO NOTHING makes
          // repeated and concurrent submissions return the same success path.
          await executor.query(queries.joinWaitlist, [email]);
          return {
            status: 200,
            body: { ok: true, message: SUCCESS_MESSAGE }
          };
        } catch (error) {
          // Never log the submitted email or database detail values.
          console.error("Playtest signup insert failed", { code: postgresErrorCode(error) });
          return {
            status: 500,
            body: { ok: false, error: FAILURE_MESSAGE }
          };
        }
      }
    }
  ];
}
