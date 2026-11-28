import { describe, expect, it } from "vitest";
import { createS3MediaStore, type S3LikeClient } from "./s3.js";
import { MediaInputError } from "./types.js";

const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);

type Stored = { data: Buffer; contentType: string };

function fakeClient() {
  const files = new Map<string, Stored>();
  const client: S3LikeClient = {
    async send(command) {
      const input = (command as {
        input?: { Key?: string; Body?: unknown; ContentType?: string };
      }).input;

      if (!input?.Key) {
        return {};
      }

      if (input.Body !== undefined) {
        files.set(input.Key, {
          data: Buffer.from(input.Body as Uint8Array),
          contentType: input.ContentType ?? "",
        });
        return {};
      }

      const file = files.get(input.Key);
      if (!file) {
        throw Object.assign(new Error("NoSuchKey"), { name: "NoSuchKey" });
      }
      return { Body: { transformToByteArray: async () => new Uint8Array(file.data) } };
    },
  };

  return { client, files };
}

describe("s3 media store", () => {
  it("puts and gets an image through the client", async () => {
    const { client, files } = fakeClient();
    const store = createS3MediaStore({ bucket: "miamakes-media", client });

    const stored = await store.save(jpeg);
    expect(stored.url).toMatch(/^\/media\/[a-f0-9-]+\.jpg$/);
    expect(stored.contentType).toBe("image/jpeg");
    expect(files.has(stored.name)).toBe(true);

    const found = await store.read(stored.name);
    expect(found?.contentType).toBe("image/jpeg");
    expect(found?.data.equals(jpeg)).toBe(true);
  });

  it("returns null for a missing object and unsafe names", async () => {
    const { client } = fakeClient();
    const store = createS3MediaStore({ bucket: "miamakes-media", client });

    expect(await store.read("00000000-0000-0000-0000-000000000000.jpg")).toBeNull();
    expect(await store.read("../secrets.jpg")).toBeNull();
  });

  it("rejects non-images before calling the client", async () => {
    const { client, files } = fakeClient();
    const store = createS3MediaStore({ bucket: "miamakes-media", client });

    await expect(store.save(Buffer.from("not an image"))).rejects.toBeInstanceOf(MediaInputError);
    expect(files.size).toBe(0);
  });
});
