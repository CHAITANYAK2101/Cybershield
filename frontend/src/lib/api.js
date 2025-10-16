import axios from "axios";

const API_BASE = "http://localhost:4000";

export const api = axios.create({
  baseURL: `${API_BASE}/api`,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function saveAuth(token, sessionType) {
  localStorage.setItem("token", token);
  localStorage.setItem("sessionType", sessionType);
}

export function getSessionType() {
  return localStorage.getItem("sessionType");
}

export function clearAuth() {
  localStorage.removeItem("token");
  localStorage.removeItem("sessionType");
}

export function getRole() {
  const token = localStorage.getItem("token");
  if (!token) return null;
  try {
    const [, payload] = token.split(".");
    const json = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    return json.role || null;
  } catch {
    return null;
  }
}

export function isAuthenticated() {
  return !!localStorage.getItem("token");
}

export function resolveDefaultRoute() {
  const role = getRole();
  const sessionType = getSessionType();
  if (role === "admin" || (role && role.startsWith("admin_"))) return "/admin";
  if (sessionType === "decoy_user") return "/vault/decoy";
  if (sessionType === "real_user") return "/vault/real";
  return "/login";
}



