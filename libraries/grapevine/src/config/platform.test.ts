import { describe, expect, it } from "vitest";
import { hostPlatform } from "./platform.js";

describe("host platform", () => {
    it("matches the runtime process platform", () => {
        expect(hostPlatform.os).toBe(process.platform);
        expect(hostPlatform.isWindows).toBe(process.platform === "win32");
        expect(hostPlatform.enforcesPosixFileModes).toBe(process.platform !== "win32");
    });
});
