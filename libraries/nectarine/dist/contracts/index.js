"use strict";
/**
 * Driver-free contracts for Nectarine.
 *
 * Nothing here imports an adapter or a database driver, so the module is safe
 * to export from the package root alongside the compiler and config entries.
 * Adapter factories stay on their adapter subpaths.
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
__exportStar(require("./errors.js"), exports);
__exportStar(require("./diagnostics.js"), exports);
__exportStar(require("./connection.js"), exports);
__exportStar(require("./transaction.js"), exports);
__exportStar(require("./runtime.js"), exports);
__exportStar(require("./seeds.js"), exports);
//# sourceMappingURL=index.js.map