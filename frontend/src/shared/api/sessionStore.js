export const ACCESS_TOKEN_KEY = "access_token";
const LOGOUT_KEY = "engblog.logout";
let revision = 0;
const listeners = new Set();

export function subscribeSession(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function sessionChanged() {
  revision++;
  for (const listener of listeners) listener();
}

// Retire persistent credentials from earlier builds without importing them.
localStorage.removeItem(ACCESS_TOKEN_KEY);
localStorage.removeItem("user");

export function getStoredToken() {
  return sessionStorage.getItem(ACCESS_TOKEN_KEY);
}

export function sessionRevision() {
  return revision;
}

export function setSession({ access_token }) {
  if (typeof access_token !== "string" || !access_token.trim()) {
    throw new Error("Missing session token");
  }
  sessionStorage.setItem(ACCESS_TOKEN_KEY, access_token);
  sessionChanged();
}

export function clearSession() {
  sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  sessionStorage.removeItem("admin_forbidden");
  sessionChanged();
}

export function logout() {
  clearSession();
  localStorage.setItem(LOGOUT_KEY, String(Date.now()));
}

window.addEventListener("storage", (event) => {
  if (event.key === LOGOUT_KEY && getStoredToken()) {
    clearSession();
    window.location.replace("/login");
  }
});
