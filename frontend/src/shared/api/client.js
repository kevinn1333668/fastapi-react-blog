import { API_BASE } from "../config/api.js";
import { getStoredToken, clearSession, sessionRevision } from "./sessionStore.js";

export class AuthError extends Error {
  constructor(code) {
    super(code);
    this.name = "AuthError";
    this.code = code;
  }
}

export class ForbiddenError extends Error {
  constructor() {
    super("FORBIDDEN");
    this.status = 403;
    this.name = "ForbiddenError";
    this.code = "FORBIDDEN";
  }
}

export async function apiFetch(path, options = {}) {
  const revision = sessionRevision();
  const token = getStoredToken();
  if (!token) {
    throw new AuthError("NO_TOKEN");
  }

  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (revision !== sessionRevision()) {
    throw new DOMException("Session changed", "AbortError");
  }

  if (res.status === 401) {
    clearSession();
    throw new AuthError("UNAUTHORIZED");
  }

  if (res.status === 403) {
    throw new ForbiddenError();
  }

  return res;
}

// JSON by default. Pass body for multipart uploads or URL-encoded credentials.
export async function request(path, { authenticated = true, json, ...options } = {}) {
  if (json !== undefined) {
    options.headers = new Headers(options.headers);
    options.headers.set("Content-Type", "application/json");
    options.body = JSON.stringify(json);
  }

  const response = authenticated
    ? await apiFetch(path, options)
    : await fetch(`${API_BASE}${path}`, options);

  if (!response.ok) {
    const error = new Error(`HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  if (options.method === "DELETE" || response.status === 204) return true;
  return response.json();
}
