const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export const UPLOADS_BASE = API_BASE.replace(/\/api$/, "");

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("agri_token");
  const headers = { ...(options.headers || {}) };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const isFormData = options.body instanceof FormData;
  if (!isFormData && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || "Request failed. Please try again.");
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}
