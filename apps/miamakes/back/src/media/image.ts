export type ImageContentType = "image/jpeg" | "image/png" | "image/webp";

/** Decoded bytes. The base64 request is larger; the route caps that first. */
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export function sniffImage(data: Buffer): ImageContentType | null {
  if (data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) {
    return "image/jpeg";
  }

  if (
    data.length >= 8 &&
    data[0] === 0x89 &&
    data[1] === 0x50 &&
    data[2] === 0x4e &&
    data[3] === 0x47 &&
    data[4] === 0x0d &&
    data[5] === 0x0a &&
    data[6] === 0x1a &&
    data[7] === 0x0a
  ) {
    return "image/png";
  }

  if (
    data.length >= 12 &&
    data.subarray(0, 4).toString("ascii") === "RIFF" &&
    data.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
}

export function extensionFor(contentType: ImageContentType): "jpg" | "png" | "webp" {
  if (contentType === "image/jpeg") {
    return "jpg";
  }
  if (contentType === "image/png") {
    return "png";
  }
  return "webp";
}

/** Random UUIDs only. Rejects separators, traversal, and anything hand-typed. */
export function isSafeMediaName(name: string): boolean {
  return /^[a-f0-9-]{36}\.(jpg|png|webp)$/i.test(name);
}
