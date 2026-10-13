import { redirect } from "react-router-dom";
import { getStoredToken } from "../../api/auth";
import {
  ensureAdminAccess,
  handleApiGuardError,
  isAdminUser,
} from "../../api/guards";

export function requireAuthOrRedirect() {
  if (!getStoredToken()) {
    throw redirect("/login");
  }
}

export function requireUserFeedOrRedirect() {
  requireAuthOrRedirect();
  if (isAdminUser()) {
    throw redirect("/settings");
  }
}

export function requireAdminOrRedirect() {
  ensureAdminAccess();
}

export async function withApiGuard(loaderFn) {
  try {
    return await loaderFn();
  } catch (err) {
    handleApiGuardError(err);
  }
}
