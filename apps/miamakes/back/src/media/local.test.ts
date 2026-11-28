import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createLocalMediaStore } from "./local.js";
import { MediaInputError } from "./types.js";

const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);

let directory: string;

beforeEach(async () => {
  directory = await mkdtemp(path.join(tmpdir(), "miamakes-media-"));
});

afterEach(async () => {
  await rm(directory, { recursive: true, force: true });
});

describe("local media store", () => {
  it("stores and reads a JPEG under a random name", async () => {
    const store = createLocalMediaStore(directory);
    const stored = await store.save(jpeg);

    expect(stored.url).toMatch(/^\/media\/[a-f0-9-]+\.jpg$/);
    expect(stored.contentType).toBe("image/jpeg");
    expect(stored.bytes).toBe(jpeg.length);

    const found = await store.read(stored.name);
    expect(found?.contentType).toBe("image/jpeg");
    expect(found?.data.equals(jpeg)).toBe(true);
  });

  it("rejects non-images and unsafe names", async () => {
    const store = createLocalMediaStore(directory);

    await expect(store.save(Buffer.from("not an image"))).rejects.toBeInstanceOf(MediaInputError);
    await expect(store.save(Buffer.alloc(0))).rejects.toBeInstanceOf(MediaInputError);
    expect(await store.read("../etc/passwd")).toBeNull();
    expect(await store.read("not-a-uuid.jpg")).toBeNull();
  });
});
