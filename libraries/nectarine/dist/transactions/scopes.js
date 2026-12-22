"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.scopeStorage = scopeStorage;
exports.assertNoNestedScope = assertNoNestedScope;
exports.newTransactionScope = newTransactionScope;
exports.newPinnedScope = newPinnedScope;
const node_crypto_1 = require("node:crypto");
const node_async_hooks_1 = require("node:async_hooks");
const errors_js_1 = require("../contracts/errors.js");
const stores = new WeakMap();
/** One store per adapter instance: two adapters never see each other's scopes. */
function scopeStorage(owner) {
    let store = stores.get(owner);
    if (store === undefined) {
        store = new node_async_hooks_1.AsyncLocalStorage();
        stores.set(owner, store);
    }
    return store;
}
/**
 * Reject a second scope on the same adapter in the same async context.
 *
 * A sibling `als.run` is independent; only an *active* inherited scope blocks.
 * A settled scope does not, so detached continuations cannot deadlock a later
 * transaction. `allowPinnedScope` is the adapter's `nestedPinnedScope: "allow"`
 * policy and applies only to an active *pinned* scope: nesting two transactions
 * is never allowed.
 */
function assertNoNestedScope(owner, options = {}) {
    const active = scopeStorage(owner).getStore();
    if (active === undefined || active.state !== "active") {
        return;
    }
    if (active.kind === "pinned" && options.allowPinnedScope === true) {
        return;
    }
    throw new errors_js_1.NectarineError("NECTARINE_TX_NESTED", active.kind === "pinned"
        ? "Cannot open a transaction inside an active pinned client scope"
        : `Cannot open a new execution scope inside transaction "${active.name}"`, {
        details: {
            reason: active.kind === "pinned" ? "pinned-scope" : "nested-transaction",
            scopeId: active.id,
        },
    });
}
function newTransactionScope(name) {
    return { kind: "transaction", id: (0, node_crypto_1.randomUUID)(), name, state: "active" };
}
function newPinnedScope(name = "pinned") {
    return { kind: "pinned", id: (0, node_crypto_1.randomUUID)(), name, state: "active" };
}
//# sourceMappingURL=scopes.js.map