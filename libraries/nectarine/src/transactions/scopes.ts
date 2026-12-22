import { randomUUID } from "node:crypto";
import { AsyncLocalStorage } from "node:async_hooks";
import { NectarineError } from "../contracts/errors.js";

export type ScopeKind = "transaction" | "pinned";
export type ScopeState = "active" | "settled";

/** One execution scope, inherited through async continuations. */
export type ExecutionScope = {
    kind: ScopeKind;
    id: string;
    name: string;
    state: ScopeState;
};

const stores = new WeakMap<object, AsyncLocalStorage<ExecutionScope>>();

/** One store per adapter instance: two adapters never see each other's scopes. */
export function scopeStorage(owner: object): AsyncLocalStorage<ExecutionScope> {
    let store = stores.get(owner);
    if (store === undefined) {
        store = new AsyncLocalStorage<ExecutionScope>();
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
export function assertNoNestedScope(
    owner: object,
    options: { allowPinnedScope?: boolean } = {},
): void {
    const active = scopeStorage(owner).getStore();
    if (active === undefined || active.state !== "active") {
        return;
    }
    if (active.kind === "pinned" && options.allowPinnedScope === true) {
        return;
    }
    throw new NectarineError(
        "NECTARINE_TX_NESTED",
        active.kind === "pinned"
            ? "Cannot open a transaction inside an active pinned client scope"
            : `Cannot open a new execution scope inside transaction "${active.name}"`,
        {
            details: {
                reason: active.kind === "pinned" ? "pinned-scope" : "nested-transaction",
                scopeId: active.id,
            },
        },
    );
}

export function newTransactionScope(name: string): ExecutionScope {
    return { kind: "transaction", id: randomUUID(), name, state: "active" };
}

export function newPinnedScope(name = "pinned"): ExecutionScope {
    return { kind: "pinned", id: randomUUID(), name, state: "active" };
}