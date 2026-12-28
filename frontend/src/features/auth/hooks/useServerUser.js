import { useMatches } from "react-router-dom";

/** User confirmed by the route loader via /auth/me, not localStorage. */
export function useServerUser() {
  const matches = useMatches();

  for (let i = matches.length - 1; i >= 0; i -= 1) {
    const user = matches[i].data?.sessionUser;
    if (user && typeof user === "object") return user;
  }

  return null;
}
