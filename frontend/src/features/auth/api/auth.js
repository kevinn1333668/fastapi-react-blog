import { request } from "../../../shared/api/client.js";

export function login(username, password) {
  return request("/auth/login/", {
    authenticated: false,
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ username, password }),
  });
}

export function register(username, password) {
  return request("/auth/register/", {
    authenticated: false,
    method: "POST",
    json: { username, password },
  });
}

export function fetchMe(token) {
  return request("/auth/me", {
    authenticated: false,
    headers: { Authorization: `Bearer ${token}` },
  });
}
