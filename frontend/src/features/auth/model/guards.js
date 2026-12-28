import { redirect } from "react-router-dom";
import { loadCurrentUser } from "./session.js";
import { AuthError, ForbiddenError } from "@/shared/api/client.js";

export const ADMIN_FORBIDDEN_KEY = "admin_forbidden";

function markAdminForbidden() {
  sessionStorage.setItem(ADMIN_FORBIDDEN_KEY, "1");
}

export function consumeAdminForbidden() {
  if (sessionStorage.getItem(ADMIN_FORBIDDEN_KEY)) {
    sessionStorage.removeItem(ADMIN_FORBIDDEN_KEY);
    return true;
  }
  return false;
}

export async function requireServerUser() {
  const user = await loadCurrentUser();
  if (!user) throw redirect("/login");
  return user;
}

/** Для loaders/actions: нет токена → login, не админ по /auth/me → лента */
export async function ensureAdminAccess() {
  const user = await requireServerUser();
  if (!user.is_admin) {
    markAdminForbidden();
    throw redirect("/");
  }
  return user;
}

export function authRedirect(err) {
  if (err instanceof AuthError) return "/login";
  if (err instanceof ForbiddenError) {
    markAdminForbidden();
    return "/";
  }
  return null;
}

export function handleApiGuardError(err) {
  const target = authRedirect(err);
  if (target) throw redirect(target);
  throw err;
}
