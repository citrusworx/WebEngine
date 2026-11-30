import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { deleteSpaceObjects, listSpaceObjects, putSpaceObject } from "./spaces.js";
import { contentTypeForPath, syncSpaceDirectory } from "./sync.js";

vi.mock("./spaces.js", () => ({
    putSpaceObject: vi.fn(async () => ({ bucket: "site", key: "x", bytes: 1 })),
    listSpaceObjects: vi.fn(async () => ({ objects: [], truncated: false })),
    deleteSpaceObjects: vi.fn(async (_bucket: string, _region: string, keys: string[]) => ({
        deleted: keys,
        errors: []
    }))
}));

const mockedPut = vi.mocked(putSpaceObject);
const mockedList = vi.mocked(listSpaceObjects);
const mockedDelete = vi.mocked(deleteSpaceObjects);

describe("space directory sync", () => {
    const dirs: string[] = [];

    beforeEach(() => {
        vi.clearAllMocks();
    });

    afterEach(async () => {
        for (const dir of dirs.splice(0)) {
            await rm(dir, { recursive: true, force: true });
        }
    });

    it("maps file extensions to content types", () => {
        expect(contentTypeForPath("index.html")).toBe("text/html; charset=utf-8");
        expect(contentTypeForPath("app.JS")).toBe("text/javascript; charset=utf-8");
        expect(contentTypeForPath("font.woff2")).toBe("font/woff2");
        expect(contentTypeForPath("unknown.bin")).toBe("application/octet-stream");
    });

    it("uploads every file with a prefixed key and prunes stale remote keys", async () => {
        const root = await mkdtemp(path.join(tmpdir(), "grape-sync-"));
        dirs.push(root);
        await mkdir(path.join(root, "assets"), { recursive: true });
        await writeFile(path.join(root, "index.html"), "<h1>hi</h1>");
        await writeFile(path.join(root, "assets", "app.js"), "console.log(1)");

        mockedList.mockResolvedValueOnce({
            objects: [{ key: "static/index.html" }, { key: "static/old.html" }],
            truncated: false
        });

        await expect(
            syncSpaceDirectory("site", "nyc3", root, {
                prefix: "static/",
                delete: true,
                cache_control: "public, max-age=60"
            })
        ).resolves.toEqual({ uploaded: 2, deleted: 1 });

        expect(mockedPut).toHaveBeenCalledWith(
            "site",
            "nyc3",
            "static/index.html",
            Buffer.from("<h1>hi</h1>"),
            expect.objectContaining({
                content_type: "text/html; charset=utf-8",
                cache_control: "public, max-age=60"
            })
        );
        expect(mockedPut).toHaveBeenCalledWith(
            "site",
            "nyc3",
            "static/assets/app.js",
            Buffer.from("console.log(1)"),
            expect.objectContaining({ content_type: "text/javascript; charset=utf-8" })
        );
        expect(mockedDelete).toHaveBeenCalledWith("site", "nyc3", ["static/old.html"], expect.anything());
    });
});
