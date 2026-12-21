import { describe, expect, it } from "vitest";
import { createDiagnosticEmitter, redactDetails } from "./emitter.js";
import type { DiagnosticEvent } from "../contracts/diagnostics.js";

function collector(): { events: DiagnosticEvent[]; lines: string[]; onDiagnostic: (e: DiagnosticEvent) => void; write: (l: string) => void } {
    const events: DiagnosticEvent[] = [];
    const lines: string[] = [];
    return {
        events,
        lines,
        onDiagnostic: (event) => events.push(event),
        write: (line) => lines.push(line),
    };
}

describe("diagnostic emitter", () => {
    it("drops every detail key the code does not allow", () => {
        const redacted = redactDetails("NECTARINE_QUERY_FAILED", {
            bindCount: 2,
            errorName: "Error",
            password: "hunter2",
            connectionString: "postgres://user:hunter2@host/db",
            sql: "SELECT * FROM secrets",
            rows: [{ secret: true }],
        });

        expect(redacted).toEqual({ bindCount: 2, errorName: "Error" });
    });

    it("returns undefined when nothing survives the allowlist", () => {
        expect(redactDetails("NECTARINE_CONNECTED", { password: "hunter2" })).toBeUndefined();
        expect(redactDetails("NECTARINE_CONNECTED", undefined)).toBeUndefined();
    });

    it("builds a complete event with a library-generated timestamp", () => {
        const sink = collector();
        const emitter = createDiagnosticEmitter({
            vendor: "postgres",
            onDiagnostic: sink.onDiagnostic,
            now: () => new Date("2026-12-21T00:00:00.000Z"),
            write: sink.write,
        });

        emitter.emit("info", "NECTARINE_CONNECTED", "connect", "pool ready", { durationMs: 12 });

        expect(sink.events).toHaveLength(1);
        expect(sink.events[0]).toEqual({
            severity: "info",
            code: "NECTARINE_CONNECTED",
            vendor: "postgres",
            operation: "connect",
            message: "pool ready",
            timestamp: "2026-12-21T00:00:00.000Z",
            details: { durationMs: 12 },
        });
        expect(sink.lines).toEqual([]);
    });

    it("isolates a throwing handler to a single stderr line", () => {
        const sink = collector();
        const emitter = createDiagnosticEmitter({
            vendor: "postgres",
            onDiagnostic: () => {
                throw new TypeError("handler exploded");
            },
            write: sink.write,
        });

        expect(() => emitter.emit("error", "NECTARINE_CONNECT_FAILED", "connect", "failed")).not.toThrow();
        expect(sink.lines).toEqual(["Nectarine diagnostic handler failed: TypeError"]);
    });

    it("sends warn and error to the default sink and drops info unless debug", () => {
        const quiet = collector();
        const emitter = createDiagnosticEmitter({ vendor: "postgres", write: quiet.write });

        emitter.emit("info", "NECTARINE_CONNECTED", "connect", "pool ready");
        emitter.emit("debug", "NECTARINE_CONNECTED", "connect", "pool ready");
        emitter.emit("warn", "NECTARINE_POOL_IDLE_ERROR", "connect", "idle client error");
        emitter.emit("error", "NECTARINE_CONNECT_FAILED", "connect", "connect failed");

        expect(quiet.lines).toEqual([
            "warn: idle client error",
            "error: connect failed",
        ]);

        const verbose = collector();
        const loud = createDiagnosticEmitter({ vendor: "postgres", debug: true, write: verbose.write });
        loud.emit("info", "NECTARINE_CONNECTED", "connect", "pool ready");
        loud.emit("debug", "NECTARINE_CONNECTED", "connect", "pool ready");

        expect(verbose.lines).toEqual(["info: pool ready", "debug: pool ready"]);
    });
});
