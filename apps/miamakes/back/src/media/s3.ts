import { randomUUID } from "node:crypto";
import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { extensionFor, isSafeMediaName, MAX_IMAGE_BYTES, sniffImage } from "./image.js";
import { MediaInputError, type MediaStore, type StoredImage } from "./types.js";

/** Narrow surface so tests can fake the SDK without a bucket. */
export type S3LikeClient = {
  send(command: unknown): Promise<unknown>;
};

export function createS3MediaStore(options: {
  bucket: string;
  client: S3LikeClient;
}): MediaStore {
  const { bucket, client } = options;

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
      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: name,
          Body: data,
          ContentType: contentType,
          ContentLength: data.length,
        }),
      );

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
        const result = (await client.send(
          new GetObjectCommand({ Bucket: bucket, Key: name }),
        )) as { Body?: { transformToByteArray?: () => Promise<Uint8Array> } };

        const bytes = result.Body?.transformToByteArray
          ? await result.Body.transformToByteArray()
          : null;
        if (!bytes) {
          return null;
        }

        const data = Buffer.from(bytes);
        const contentType = sniffImage(data);
        return contentType ? { data, contentType } : null;
      } catch (error) {
        if (isMissing(error)) {
          return null;
        }
        throw error;
      }
    },
  };
}

export function createS3MediaStoreFromEnv(): MediaStore {
  const endpoint = process.env.S3_ENDPOINT?.trim();
  const bucket = process.env.S3_BUCKET?.trim();
  const accessKeyId = process.env.S3_ACCESS_KEY?.trim();
  const secretAccessKey = process.env.S3_SECRET_KEY?.trim();

  if (!endpoint || !bucket || !accessKeyId || !secretAccessKey) {
    throw new Error(
      "S3 media requires S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY, and S3_SECRET_KEY",
    );
  }

  const s3 = new S3Client({
    endpoint,
    region: process.env.S3_REGION?.trim() || "us-east-1",
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== "false",
    credentials: { accessKeyId, secretAccessKey },
  });

  return createS3MediaStore({
    bucket,
    client: { send: (command) => s3.send(command as never) },
  });
}

function isMissing(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }
  const record = error as {
    name?: unknown;
    $metadata?: { httpStatusCode?: unknown };
  };
  return record.name === "NoSuchKey" || record.$metadata?.httpStatusCode === 404;
}
