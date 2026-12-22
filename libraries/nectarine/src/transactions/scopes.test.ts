import { describe, expect, it } from "vitest";
import { NectarineError } from "../contracts/errors.js";
import {
    assertNoNestedScope,
    newPinnedScope,
    newTransactionScope,
    scopeStorage,
} from "./scopes.js";

function codeOf(run: () => void): string | undefined {
    try {
        run();
    } catch (error) {
        return (error as NectarineError).code;
    }
    return undefined;
}

describe("execution scopes", () => {
    it("rejects a nested scope on the same owner", () => {
        const owner = {};
        const scope = newTransactionScope("outer");

        scopeStorage(owner).run(scope, () => {
            expect(codeOf(() => assertNoNestedScope(owner))).toBe("NECTARINE_TX_NESTED");
        });
    });

    it("allows a new scope once the inherited one is settled", () => {
        const owner = {};
        const scope = newTransactionScope("outer");
        scope.state = "settled";

        scopeStorage(owner).run(scope, () => {
            expect(() => assertNoNestedScope(owner)).not.toThrow();
        });
    });

    it("reports the pinned-scope reason when a transaction runs inside a pinned client", () => {
        const owner = {};
        const scope = newPinnedScope();

        scopeStorage(owner).run(scope, () => {
            try {
                assertNoNestedScope(owner);
                throw new Error("expected a rejection");
            } catch (error) {
                expect((error as NectarineError).code).toBe("NECTARINE_TX_NESTED");
                expect((error as NectarineError).details).toMatchObject({ reason: "pinned-scope" });
            }
        });
    });

    it("keeps owners independent", () => {
        const first = {};
        const second = {};
        const scope = newTransactionScope("outer");

        scopeStorage(first).run(scope, () => {
            expect(() => assertNoNestedScope(second)).not.toThrow();
        });
    });

    it("gives each scope a unique id", () => {
        expect(newTransactionScope("a").id).not.toBe(newTransactionScope("a").id);
    });
});

it("allows a transaction inside a pinned scope only under the policy", () => {
    const owner = {};
    const pinned = newPinnedScope();

    scopeStorage(owner).run(pinned, () => {
        expect(codeOf(() => assertNoNestedScope(owner))).toBe("NECTARINE_TX_NESTED");
        expect(() => assertNoNestedScope(owner, { allowPinnedScope: true })).not.toThrow();
    });

    const outer = newTransactionScope("outer");
    scopeStorage(owner).run(outer, () => {
        expect(codeOf(() => assertNoNestedScope(owner, { allowPinnedScope: true }))).toBe(
            "NECTARINE_TX_NESTED",
        );
    });
});
