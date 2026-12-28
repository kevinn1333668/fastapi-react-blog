import { redirect } from "react-router-dom";
import { handleApiGuardError, requireServerUser } from "@/features/auth/model/guards.js";

export async function requireUserFeedOrRedirect() {
  const user = await requireServerUser();
  if (user.is_admin) throw redirect("/settings");
  return user;
}

// React Router can run a child loader before its parent has finished.
export function protectedLoader(guard, load, missingRedirect) {
  return async (args) => {
    await guard();
    try {
      return await load(args);
    } catch (error) {
      if (missingRedirect && error.status === 404) throw redirect(missingRedirect);
      handleApiGuardError(error);
    }
  };
}
