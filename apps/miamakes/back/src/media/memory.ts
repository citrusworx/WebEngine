import { randomUUID } from "node:crypto";
import { extensionFor, isSafeMediaName, MAX_IMAGE_BYTES, sniffImage } from "./image.js";
import { MediaInputError, type MediaStore, type StoredImage } from "./types.js";

/** Route-test and in-process adapter. Same validation as the disk store. */
export function createMemoryMediaStore(): MediaStore {
  const files = new Map<string, { data: Buffer; contentType: "image/jpeg" | "image/png" | "image/webp" }>();

  return {
    async save(data: Buffer): Promise<StoredImage> {
      if (data.length === 0) {
        throw new MediaInputError("Image is empty");
      }
      if (data.length > MAX_IMAGE_BYTES) {
        throw new MediaInputError("Image must be 5 MB or smaller");
      }

      const contentType = sniffImage(data);
      if (!contentType) {
        throw new MediaInputError("Only JPEG, PNG, and WebP images are supported");
      }

      const name = `${randomUUID()}.${extensionFor(contentType)}`;
      files.set(name, { data: Buffer.from(data), contentType });

      return {
        name,
        url: `/media/${name}`,
        contentType,
        bytes: data.length,
      };
    },

    async read(name: string) {
      if (!isSafeMediaName(name)) {
        return null;
      }
      const file = files.get(name);
      return file ? { data: Buffer.from(file.data), contentType: file.contentType } : null;
    },
  };
}
