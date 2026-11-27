import type { Task } from "./types";

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api"
).replace(/\/$/, "");

const getToken = () => localStorage.getItem("access_token");

async function request<T>(
  path: string,
  options: RequestInit = {},
  authenticated = true,
): Promise<T> {
  const token = getToken();

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(authenticated && token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const message =
      body.detail ||
      body.username?.[0] ||
      body.email?.[0] ||
      body.password?.[0] ||
      `Request failed (${response.status})`;

    throw new Error(message);
  }

  if (response.status === 204) return undefined as T;

  return response.json() as Promise<T>;
}

export const api = {
  register: (data: { username: string; email: string; password: string }) =>
    request<{ id: number; username: string; email: string }>(
      "/auth/register/",
      { method: "POST", body: JSON.stringify(data) },
      false,
    ),

  login: (data: { username: string; password: string }) =>
    request<{ access: string; refresh: string }>(
      "/auth/login/",
      { method: "POST", body: JSON.stringify(data) },
      false,
    ),

  list: () => request<Task[]>("/tasks/"),

  create: (data: Pick<Task, "title" | "description">) =>
    request<Task>("/tasks/", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (
    id: number,
    data: Partial<Pick<Task, "title" | "description" | "completed">>,
  ) =>
    request<Task>(`/tasks/${id}/`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  remove: (id: number) => request<void>(`/tasks/${id}/`, { method: "DELETE" }),
};
