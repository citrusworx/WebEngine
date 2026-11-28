import type { Memory } from "@citrusworx/miamakes-shared";
import { request } from "./client";

export function listMemories(recipeId: string): Promise<Memory[]> {
  return request(`/api/recipes/${encodeURIComponent(recipeId)}/memories`);
}

export function createMemory(recipeId: string, body: string): Promise<Memory> {
  return request(`/api/recipes/${encodeURIComponent(recipeId)}/memories`, {
    method: "POST",
    body: { body },
  });
}

export function updateMemory(id: string, body: string): Promise<Memory> {
  return request(`/api/memories/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: { body },
  });
}

export function deleteMemory(id: string): Promise<{ ok: boolean; id: string }> {
  return request(`/api/memories/${encodeURIComponent(id)}`, { method: "DELETE" });
}
