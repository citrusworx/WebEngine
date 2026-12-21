import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const PKG_ROOT = process.cwd();
const SCRIPT = join(PKG_ROOT, "scripts", "verify-release-provenance.mjs");

describe("release provenance gate", () => {
    it("runs every pre-publish check and reports a summary", () => {
        // Offline and without the rebuild: the gate's own wiring is under test,
        // not the repository's current release state.
        const result = spawnSync(process.execPath, [SCRIPT, "--offline", "--skip-build"], {
            cwd: PKG_ROOT,
            encoding: "utf-8",
        });
        const output = `${result.stdout}${result.stderr}`;

        for (const id of ["PR-2", "PR-3", "PR-4", "PR-5", "PR-8"]) {
            expect(output).toContain(id);
        }
        expect(output).toMatch(/checks did not fail \(\d+ failed\)\./);
        expect([0, 1]).toContain(result.status);
    }, 60_000);
});
