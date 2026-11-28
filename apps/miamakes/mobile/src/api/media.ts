import { request } from "./client";

export type UploadedImage = {
  name: string;
  url: string;
  contentType: string;
  bytes: number;
};

export function uploadImage(input: { data: string; contentType: string }): Promise<UploadedImage> {
  return request("/api/media", { method: "POST", body: input });
}
