import path from "node:path";
import { fileURLToPath } from "node:url";
import { createLocalMediaStore } from "./local.js";
import { createMemoryMediaStore } from "./memory.js";
import { createS3MediaStoreFromEnv } from "./s3.js";
import type { MediaStore } from "./types.js";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export function resolveMediaDirectory(): string {
  const configured = process.env.MEDIA_DIR?.trim();
  return configured ? path.resolve(configured) : path.join(packageRoot, "media");
}

/** `MEDIA_DRIVER=s3` for MinIO/S3; local disk otherwise. */
export function createMediaStore(): MediaStore {
  const driver = process.env.MEDIA_DRIVER?.trim().toLowerCase();

  if (driver === "s3") {
    return createS3MediaStoreFromEnv();
  }
  if (driver && driver !== "local") {
    throw new Error(`Unknown MEDIA_DRIVER "${driver}"; use local or s3`);
  }

  return createLocalMediaStore(resolveMediaDirectory());
}

export { createLocalMediaStore } from "./local.js";
export { createMemoryMediaStore } from "./memory.js";
export { createS3MediaStore, createS3MediaStoreFromEnv } from "./s3.js";
export type { S3LikeClient } from "./s3.js";
export { MediaInputError } from "./types.js";
export { MAX_IMAGE_BYTES, isSafeMediaName, sniffImage } from "./image.js";
export type { ImageContentType } from "./image.js";
export type { MediaStore, StoredImage } from "./types.js";
