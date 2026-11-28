import { API_BASE } from "../api/client";

/** Uploaded photos are stored as /media/...; external URLs pass through. */
export function mediaUrl(url: string | null | undefined): string | null {
  if (!url) {
    return null;
  }
  return url.startsWith("/") ? `${API_BASE}${url}` : url;
}
