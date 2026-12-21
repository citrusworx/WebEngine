import { describe, expect, it } from "vitest";
import { NectarineError, TransactionError } from "./index.js";

describe("Nectarine error contracts", () => {
    it("carries code, details and cause on NectarineError", () => {
        const cause = new Error("driver refused");
        const error = new NectarineError("NECTARINE_QUERY_FAILED", "query failed", {
            details: { resource: "user", method: "get" },
            cause,
        });

        expect(error).toBeInstanceOf(Error);
        expect(error).toBeInstanceOf(NectarineError);
        expect(error.name).toBe("NectarineError");
        expect(error.code).toBe("NECTARINE_QUERY_FAILED");
        expect(error.details).toEqual({ resource: "user", method: "get" });
        expect(error.cause).toBe(cause);
        expect(error.message).toBe("query failed");
    });

    it("omits details and cause when they are not supplied", () => {
        const error = new NectarineError("NECTARINE_NOT_CONNECTED", "not connected");

        expect(error.details).toBeUndefined();
        expect(error.cause).toBeUndefined();
    });

    it("derives committed from the outcome and preserves phase and suppressed", () => {
        const suppressed = [new Error("release failed")];
        const rolledBack = new TransactionError("handler failed", {
            code: "NECTARINE_QUERY_FAILED",
            outcome: "rolledBack",
            phase: "handler",
            suppressed,
        });

        expect(rolledBack).toBeInstanceOf(NectarineError);
        expect(rolledBack.name).toBe("TransactionError");
        expect(rolledBack.outcome).toBe("rolledBack");
        expect(rolledBack.phase).toBe("handler");
        expect(rolledBack.committed).toBe(false);
        expect(rolledBack.suppressed).toBe(suppressed);

        const unknown = new TransactionError("commit unacknowledged", {
            code: "NECTARINE_TX_COMMIT_FAILED",
            outcome: "unknown",
            phase: "commit",
        });

        expect(unknown.committed).toBe(false);
        expect(unknown.suppressed).toEqual([]);
    });

    it("reports committed only for the committed outcome", () => {
        const committed = new TransactionError("afterCommit threw", {
            code: "NECTARINE_TX_AFTER_COMMIT_FAILED",
            outcome: "committed",
            phase: "afterCommit",
        });

        expect(committed.committed).toBe(true);
        expect(committed.outcome).toBe("committed");
    });
});
