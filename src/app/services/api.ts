const API_BASE_URL = import.meta.env.VITE_API_URL ?? "/api";
const TOKEN_KEY = "parkease_token";

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setSession(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);

  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const text = await response.text();
  const payload = text ? JSON.parse(text) : null;

  if (!response.ok) {
    if (response.status === 401) clearSession();
    throw new ApiError(payload?.message ?? "No se pudo completar la solicitud.", response.status, payload?.details);
  }

  return payload?.data ?? payload;
}

export const api = {
  login: (credentials: { email: string; password: string }) =>
    apiRequest<{ token: string; user: unknown }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    }),
  me: () => apiRequest("/auth/me"),
  logout: () => apiRequest("/auth/logout", { method: "POST" }),
  dashboard: () => apiRequest("/dashboard"),
  vehicles: (params = "") => apiRequest(`/vehicles${params}`),
  updateVehicle: (id: number, payload: { plate?: string; type?: string }) =>
    apiRequest(`/vehicles/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  deleteVehicle: (id: number) =>
    apiRequest(`/vehicles/${id}`, { method: "DELETE" }),
  registerEntry: (payload: { plate: string; type: string; spaceId?: string }) =>
    apiRequest("/entries", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  previewExit: (plate: string) =>
    apiRequest(`/exits/preview?plate=${encodeURIComponent(plate)}`),
  registerExit: (payload: { plate: string }) =>
    apiRequest("/exits", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  spaces: () => apiRequest("/spaces"),
  payments: (params = "") => apiRequest(`/payments${params}`),
  markPaymentAsPaid: (id: number) =>
    apiRequest(`/payments/${id}/pay`, { method: "PATCH" }),
  profile: () => apiRequest("/profile"),
  updateProfile: (payload: { name: string; email: string; phone: string }) =>
    apiRequest("/profile", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  changePassword: (payload: { currentPassword: string; newPassword: string; confirmPassword: string }) =>
    apiRequest("/profile/password", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
};
