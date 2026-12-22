import type { CreateNectarineRuntimeOptions, NectarineRuntime } from "../contracts/runtime.js";
/**
 * Build a driver-free runtime over loaded resources.
 *
 * Precedence: filter → named handler → catch-all handler → compiled SQL.
 * An unbound call throws by default; `unbound: "notImplemented"` returns a
 * typed sentinel instead, so a host can degrade deliberately.
 */
export declare function createNectarineRuntime(options: CreateNectarineRuntimeOptions): NectarineRuntime;
