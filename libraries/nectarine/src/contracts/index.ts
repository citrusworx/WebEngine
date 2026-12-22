/**
 * Driver-free contracts for Nectarine.
 *
 * Nothing here imports an adapter or a database driver, so the module is safe
 * to export from the package root alongside the compiler and config entries.
 * Adapter factories stay on their adapter subpaths.
 */

export * from "./errors.js";
export * from "./diagnostics.js";
export * from "./connection.js";
export * from "./transaction.js";
export * from "./runtime.js";
export * from "./seeds.js";

