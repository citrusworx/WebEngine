import { AsyncLocalStorage } from "node:async_hooks";
export type ScopeKind = "transaction" | "pinned";
export type ScopeState = "active" | "settled";
/** One execution scope, inherited through async continuations. */
export type ExecutionScope = {
    kind: ScopeKind;
    id: string;
    name: string;
    state: ScopeState;
};
/** One store per adapter instance: two adapters never see each other's scopes. */
export declare function scopeStorage(owner: object): AsyncLocalStorage<ExecutionScope>;
/**
 * Reject a second scope on the same adapter in the same async context.
 *
 * A sibling `als.run` is independent; only an *active* inherited scope blocks.
 * A settled scope does not, so detached continuations cannot deadlock a later
 * transaction.
 */
export declare function assertNoNestedScope(owner: object): void;
export declare function newTransactionScope(name: string): ExecutionScope;
export declare function newPinnedScope(name?: string): ExecutionScope;
