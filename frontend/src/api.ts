import type { Task } from "./types";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api").replace(/\/$/, "");

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const message = body.detail || body.title?.[0] || `Request failed (${response.status})`;
    throw new Error(message);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const api = {
  list: () => request<Task[]>("/tasks/"),
  create: (data: Pick<Task, "title" | "description">) =>
    request<Task>("/tasks/", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<Pick<Task, "title" | "description" | "completed">>) =>
    request<Task>(`/tasks/${id}/`, { method: "PATCH", body: JSON.stringify(data) }),
  remove: (id: number) => request<void>(`/tasks/${id}/`, { method: "DELETE" }),
};
