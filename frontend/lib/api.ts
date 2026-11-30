const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) { super(message); this.name = "ApiError"; }
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData)) headers.set("Content-Type", "application/json");
  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem("engineeredwithai_token");
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }
  let response: Response;
  try { response = await fetch(`${API_URL}${path}`, { ...options, headers, cache: "no-store" }); }
  catch { throw new ApiError("Could not reach the API. Check that the backend is running.", 0); }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = Array.isArray(payload.message) ? payload.message.join("; ") : payload.message;
    throw new ApiError(message || "Something went wrong. Please try again.", response.status);
  }
  return payload as T;
}
