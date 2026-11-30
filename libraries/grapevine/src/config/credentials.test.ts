import { afterEach, describe, expect, it } from "vitest";
import { resolveDoToken, tryResolveDoToken } from "./credentials.js";

describe("DigitalOcean token resolver", () => {
    const originalDoToken = process.env.DO_TOKEN;
    const originalCustomToken = process.env.CITRODE_DO_TOKEN;

    afterEach(() => {
        if (originalDoToken === undefined) {
            delete process.env.DO_TOKEN;
        } else {
            process.env.DO_TOKEN = originalDoToken;
        }
        if (originalCustomToken === undefined) {
            delete process.env.CITRODE_DO_TOKEN;
        } else {
            process.env.CITRODE_DO_TOKEN = originalCustomToken;
        }
    });

    it("reads DO_TOKEN by default", () => {
        process.env.DO_TOKEN = "default-token";
        expect(resolveDoToken()).toBe("default-token");
        expect(tryResolveDoToken()).toEqual({ env: "DO_TOKEN", set: true });
    });

    it("normalizes a custom credentials.env to DO_TOKEN", () => {
        delete process.env.DO_TOKEN;
        process.env.CITRODE_DO_TOKEN = "citrode-token";

        expect(resolveDoToken({ source: "env", env: "CITRODE_DO_TOKEN" })).toBe("citrode-token");
        expect(process.env.DO_TOKEN).toBe("citrode-token");
    });

    it("reports a missing default token without throwing", () => {
        delete process.env.DO_TOKEN;
        expect(() => resolveDoToken()).toThrow(/DO_TOKEN is not set/);
        expect(tryResolveDoToken()).toEqual({ env: "DO_TOKEN", set: false });
    });

    it("reports a missing custom token with the requested env name", () => {
        delete process.env.CITRODE_DO_TOKEN;
        expect(tryResolveDoToken({ source: "env", env: "CITRODE_DO_TOKEN" })).toEqual({
            env: "CITRODE_DO_TOKEN",
            set: false
        });
    });
});
