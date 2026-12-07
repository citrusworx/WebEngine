export type ExampleRecord = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  language: string;
  code: string;
  sort_order: number;
  created_at: string;
};

const API_BASE = import.meta.env.VITE_API_BASE ?? "";

async function request<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, { signal });
  const text = await response.text();
  const payload: unknown = text ? JSON.parse(text) : undefined;

  if (!response.ok) {
    const message =
      payload &&
      typeof payload === "object" &&
      "error" in payload &&
      typeof payload.error === "string"
        ? payload.error
        : text || `Request failed (${response.status})`;
    throw new Error(message);
  }

  return payload as T;
}

export function listExamples(signal?: AbortSignal): Promise<ExampleRecord[]> {
  return request<ExampleRecord[]>("/api/examples", signal);
}
