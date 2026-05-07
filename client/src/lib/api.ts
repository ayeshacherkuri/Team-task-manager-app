const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE";

function getToken() {
  return localStorage.getItem("ttm_token");
}

export function setToken(token: string | null) {
  if (!token) localStorage.removeItem("ttm_token");
  else localStorage.setItem("ttm_token", token);
}

async function request<T>(method: HttpMethod, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    const message = data?.message || `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

export const api = {
  health: () => request<{ ok: boolean }>("GET", "/api/health"),
  register: (input: { name: string; email: string; password: string; teamName?: string; adminInviteCode?: string }) =>
    request<{
      token: string;
      user: { id: string; name: string; email: string; role: "admin" | "member" };
      project: { id: string; title: string };
    }>(
      "POST",
      "/api/auth/register",
      input
    ),
  login: (input: { email: string; password: string }) =>
    request<{ token: string; user: { id: string; name: string; email: string; role: "admin" | "member" } }>(
      "POST",
      "/api/auth/login",
      input
    ),
  me: () => request<{ user: { id: string; name: string; email: string; role: "admin" | "member" } }>("GET", "/api/auth/me"),
  logout: () => request<{ ok: boolean }>("POST", "/api/auth/logout"),

  listTeams: () =>
    request<{ teams: { id: string; name: string; ownerId: string; memberIds: string[] }[] }>("GET", "/api/teams"),
  createTeam: (input: { name: string }) => request<{ team: { id: string; name: string } }>("POST", "/api/teams", input),

  listTasks: (teamId: string) => request<{ tasks: any[] }>("GET", `/api/tasks?teamId=${encodeURIComponent(teamId)}`),
  createTask: (input: {
    teamId: string;
    title: string;
    description?: string;
    status?: "todo" | "in_progress" | "done";
    priority?: "low" | "medium" | "high";
    dueDate?: string | null;
    assignedToUserId?: string | null;
  }) => request<{ task: any }>("POST", "/api/tasks", input),
  updateTask: (taskId: string, input: Partial<{ title: string; description: string; status: string; priority: string; dueDate: string | null }>) =>
    request<{ task: any }>("PATCH", `/api/tasks/${taskId}`, input),
  deleteTask: (taskId: string) => request<{ ok: boolean }>("DELETE", `/api/tasks/${taskId}`),

  adminListUsers: () => request<{ users: { id: string; name: string; email: string; role: string; createdAt: string }[] }>("GET", "/api/admin/users"),
};

