import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { extensionFor, isSafeMediaName, MAX_IMAGE_BYTES, sniffImage } from "./image.js";
import { MediaInputError, type MediaStore, type StoredImage } from "./types.js";

/**
 * Local disk adapter. For deployment, point MEDIA_DIR at a persistent volume,
 * or replace this with an object-store adapter behind the same interface.
 */
export function createLocalMediaStore(directory: string): MediaStore {
  const root = path.resolve(directory);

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
      await mkdir(root, { recursive: true });
      await writeFile(path.join(root, name), data);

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

      try {
        const data = await readFile(path.join(root, name));
        const contentType = sniffImage(data);
        return contentType ? { data, contentType } : null;
      } catch {
        return null;
      }
    },
  };
}
