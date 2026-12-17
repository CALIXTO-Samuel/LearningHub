const BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\\/$/, "");

export function apiConfigured() { return BASE_URL.length > 0; }
export function getSessionToken() {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem("learninghub_session");
}
export function setSessionToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) sessionStorage.setItem("learninghub_session", token);
  else sessionStorage.removeItem("learninghub_session");
}
export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!BASE_URL) throw new Error("A API ainda não foi configurada.");
  const token = getSessionToken();
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${BASE_URL}${path}`, { ...init, headers, cache: "no-store" });
  const data = await response.json().catch(() => ({})) as T & { error?: string };
  if (!response.ok) throw new Error(data.error || "Não foi possível concluir a operação.");
  return data;
}
