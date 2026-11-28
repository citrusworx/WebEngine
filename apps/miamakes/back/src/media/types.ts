import type { ImageContentType } from "./image.js";

export type StoredImage = {
  name: string;
  url: string;
  contentType: ImageContentType;
  bytes: number;
};

export type MediaStore = {
  save(data: Buffer): Promise<StoredImage>;
  read(name: string): Promise<{ data: Buffer; contentType: ImageContentType } | null>;
};

export class MediaInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MediaInputError";
  }
}
